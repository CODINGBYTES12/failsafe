from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
import pandas as pd
import io
import random
import csv
from typing import List, Optional, Dict, Any
from ..database import get_db
from .. import crud, schemas, auth, models
from ..ml import model, interventions

router = APIRouter(prefix="/api/students", tags=["Students"])

# Lists of realistic names for synthesis if they are not in the uploaded CSV
FIRST_NAMES_F = ["Sophia", "Olivia", "Emma", "Ava", "Isabella", "Mia", "Amelia", "Harper", "Evelyn", "Abigail", "Emily", "Elizabeth", "Sofia", "Avery", "Ella", "Scarlett", "Grace", "Chloe", "Victoria", "Lily"]
FIRST_NAMES_M = ["Liam", "Noah", "Oliver", "Elijah", "William", "James", "Benjamin", "Lucas", "Henry", "Alexander", "Mason", "Michael", "Ethan", "Daniel", "Jacob", "Logan", "Jackson", "Levi", "Sebastian", "Jack"]
LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"]

def synthesize_name(sex: str) -> str:
    first = random.choice(FIRST_NAMES_F) if sex == 'F' else random.choice(FIRST_NAMES_M)
    last = random.choice(LAST_NAMES)
    return f"{first} {last}"

@router.get("", response_model=schemas.StudentListResponse)
def read_students(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    course: Optional[str] = None,
    is_at_risk: Optional[bool] = None,
    sort_by: Optional[str] = None,
    sort_order: str = "desc",
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    items, total = crud.get_students(
        db, skip=skip, limit=limit, search=search, course=course, 
        is_at_risk=is_at_risk, sort_by=sort_by, sort_order=sort_order
    )
    return {"items": items, "total": total}

@router.get("/{student_id}", response_model=schemas.StudentResponse)
def read_student(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    db_student = crud.get_student(db, student_id=student_id)
    if db_student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return db_student

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_students_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_role(["faculty", "hod"]))
):
    """
    Uploads student records via CSV. Matches column headers of the UCI Student Performance Dataset,
    predicts failure risk and SHAP values for each, and saves them to the database.
    """
    if not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Only CSV files are supported."
        )

    try:
        # Read the file content
        content = await file.read()
        
        # Check first line to detect separator
        first_line = content[:1000].decode('utf-8')
        separator = ';' if ';' in first_line else ','
        
        # Parse CSV with detected separator
        df = pd.read_csv(io.StringIO(content.decode('utf-8')), sep=separator)
        
        # Check for essential columns (using UCI names)
        required_cols = ['age', 'studytime', 'failures', 'absences', 'G1']
        missing_cols = [c for c in required_cols if c not in df.columns]
        if missing_cols:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"CSV is missing required columns: {', '.join(missing_cols)}"
            )

        students_added = 0
        students_updated = 0
        
        # We need to ensure we have a course column. Default to "math" if not specified.
        if 'course' not in df.columns:
            df['course'] = 'math'
            
        # Standardize columns that might have yes/no or uppercase/lowercase variations
        binary_cols = ['schoolsup', 'famsup', 'paid', 'activities', 'nursery', 'higher', 'internet', 'romantic']
        for col in binary_cols:
            if col in df.columns:
                df[col] = df[col].astype(str).str.lower().str.strip()
            else:
                df[col] = 'no'

        for idx, row in df.iterrows():
            row_dict = row.to_dict()
            
            # Synthesize or extract student code
            if 'student_code' in row_dict and pd.notna(row_dict['student_code']):
                code = str(row_dict['student_code'])
            else:
                code = f"STU{random.randint(100000, 999999)}"
                
            # Synthesize or extract name
            if 'name' in row_dict and pd.notna(row_dict['name']):
                name = str(row_dict['name'])
            else:
                sex = row_dict.get('sex', 'F')
                name = synthesize_name(sex)
                
            # Clean numeric values
            row_dict['age'] = int(row_dict.get('age', 18))
            row_dict['traveltime'] = int(row_dict.get('traveltime', 1))
            row_dict['studytime'] = int(row_dict.get('studytime', 2))
            row_dict['failures'] = int(row_dict.get('failures', 0))
            row_dict['famrel'] = int(row_dict.get('famrel', 4))
            row_dict['freetime'] = int(row_dict.get('freetime', 3))
            row_dict['goout'] = int(row_dict.get('goout', 3))
            row_dict['Dalc'] = int(row_dict.get('Dalc', 1))
            row_dict['Walc'] = int(row_dict.get('Walc', 1))
            row_dict['health'] = int(row_dict.get('health', 3))
            row_dict['absences'] = int(row_dict.get('absences', 0))
            row_dict['G1'] = int(row_dict.get('G1', 10))
            
            # Predict risk & SHAP explanations using ML service
            try:
                risk_prob, is_at_risk, shap_val = model.predict_risk(row_dict)
            except Exception as e:
                # Fallback if model fails or isn't loaded yet
                print(f"ML Prediction failed for row {idx}: {e}")
                risk_prob = 0.5 if row_dict['G1'] < 10 else 0.2
                is_at_risk = risk_prob >= 0.5
                shap_val = [{"feature": "G1", "shap_value": 0.3, "value": row_dict['G1']}]

            # Check if student already exists
            db_student = crud.get_student_by_code(db, student_code=code)
            
            # Construct dictionary of all columns for database models
            db_fields = {
                "student_code": code,
                "name": name,
                "course": row_dict.get('course', 'math'),
                "school": row_dict.get('school', 'GP'),
                "sex": row_dict.get('sex', 'F'),
                "age": row_dict['age'],
                "address": row_dict.get('address', 'U'),
                "famsize": row_dict.get('famsize', 'GT3'),
                "Pstatus": row_dict.get('Pstatus', 'T'),
                "Medu": int(row_dict.get('Medu', 2)),
                "Fedu": int(row_dict.get('Fedu', 2)),
                "Mjob": row_dict.get('Mjob', 'other'),
                "Fjob": row_dict.get('Fjob', 'other'),
                "reason": row_dict.get('reason', 'other'),
                "guardian": row_dict.get('guardian', 'mother'),
                "traveltime": row_dict['traveltime'],
                "studytime": row_dict['studytime'],
                "failures": row_dict['failures'],
                "schoolsup": row_dict['schoolsup'],
                "famsup": row_dict['famsup'],
                "paid": row_dict['paid'],
                "activities": row_dict['activities'],
                "nursery": row_dict['nursery'],
                "higher": row_dict['higher'],
                "internet": row_dict['internet'],
                "romantic": row_dict['romantic'],
                "famrel": row_dict['famrel'],
                "freetime": row_dict['freetime'],
                "goout": row_dict['goout'],
                "Dalc": row_dict['Dalc'],
                "Walc": row_dict['Walc'],
                "health": row_dict['health'],
                "absences": row_dict['absences'],
                "G1": row_dict['G1'],
                "G2": int(row_dict['G2']) if pd.notna(row_dict.get('G2')) else None,
                "G3": int(row_dict['G3']) if pd.notna(row_dict.get('G3')) else None,
                "risk_probability": risk_prob,
                "is_at_risk": is_at_risk,
                "shap_explanations": shap_val
            }

            if db_student:
                # Update existing student details
                for key, val in db_fields.items():
                    setattr(db_student, key, val)
                db.commit()
                db.refresh(db_student)
                
                # Delete existing interventions so we can recreate them based on new SHAP
                db.query(models.Intervention).filter(models.Intervention.student_id == db_student.id).delete()
                db.commit()
                
                student_id = db_student.id
                students_updated += 1
            else:
                # Create new student record
                new_student = models.Student(**db_fields)
                db.add(new_student)
                db.commit()
                db.refresh(new_student)
                student_id = new_student.id
                students_added += 1
                
            # Auto-generate personalized interventions from SHAP
            generated_list = interventions.generate_interventions(shap_val, db_fields["course"])
            for task in generated_list:
                crud.create_intervention(
                    db=db, 
                    student_id=student_id, 
                    title=task["title"], 
                    description=task["description"]
                )

        return {
            "message": "File processed successfully.",
            "added": students_added,
            "updated": students_updated
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error parsing CSV file: {str(e)}"
        )

@router.put("/interventions/{intervention_id}", response_model=schemas.InterventionResponse)
def update_intervention(
    intervention_id: int,
    status_update: schemas.InterventionUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    db_intervention = crud.update_intervention_status(
        db, intervention_id=intervention_id, status=status_update.status
    )
    if db_intervention is None:
        raise HTTPException(status_code=404, detail="Intervention not found")
    return db_intervention
