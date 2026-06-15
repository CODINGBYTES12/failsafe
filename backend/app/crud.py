from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc
from typing import Optional
from . import models, schemas
from .auth import get_password_hash

# --- User CRUD ---
def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_pwd = get_password_hash(user.password)
    db_user = models.User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_pwd,
        full_name=user.full_name,
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# --- Student CRUD ---
def get_student(db: Session, student_id: int):
    return db.query(models.Student).filter(models.Student.id == student_id).first()

def get_student_by_code(db: Session, student_code: str):
    return db.query(models.Student).filter(models.Student.student_code == student_code).first()

def get_students(
    db: Session, 
    skip: int = 0, 
    limit: int = 100, 
    search: Optional[str] = None,
    course: Optional[str] = None,
    is_at_risk: Optional[bool] = None,
    sort_by: Optional[str] = None,
    sort_order: str = "desc"
):
    query = db.query(models.Student)
    
    # Filtering
    if search:
        query = query.filter(
            or_(
                models.Student.name.ilike(f"%{search}%"),
                models.Student.student_code.ilike(f"%{search}%")
            )
        )
    
    if course:
        query = query.filter(models.Student.course == course)
        
    if is_at_risk is not None:
        query = query.filter(models.Student.is_at_risk == is_at_risk)
        
    # Sorting
    if sort_by:
        field = getattr(models.Student, sort_by, None)
        if field:
            if sort_order == "desc":
                query = query.order_by(desc(field))
            else:
                query = query.order_by(asc(field))
    else:
        # Default sort: highest risk probability first
        query = query.order_by(desc(models.Student.risk_probability))
        
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    
    return items, total

def create_student(db: Session, student: schemas.StudentCreate, risk_prob: float, is_at_risk: bool, shap_val: list):
    db_student = models.Student(
        **student.model_dump(),
        risk_probability=risk_prob,
        is_at_risk=is_at_risk,
        shap_explanations=shap_val
    )
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    return db_student

# --- Intervention CRUD ---
def create_intervention(db: Session, student_id: int, title: str, description: str):
    db_intervention = models.Intervention(
        student_id=student_id,
        title=title,
        description=description,
        status="pending"
    )
    db.add(db_intervention)
    db.commit()
    db.refresh(db_intervention)
    return db_intervention

def get_interventions_by_student(db: Session, student_id: int):
    return db.query(models.Intervention).filter(models.Intervention.student_id == student_id).all()

def update_intervention_status(db: Session, intervention_id: int, status: str):
    db_intervention = db.query(models.Intervention).filter(models.Intervention.id == intervention_id).first()
    if db_intervention:
        db_intervention.status = status
        db.commit()
        db.refresh(db_intervention)
    return db_intervention
