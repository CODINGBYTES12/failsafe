from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Dict, Any, List
from ..database import get_db
from .. import models, auth

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=Dict[str, Any])
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """
    Returns aggregated metrics and chart coordinates for the main dashboard.
    """
    total_students = db.query(models.Student).count()
    if total_students == 0:
        return {
            "total_students": 0,
            "at_risk_students": 0,
            "safe_students": 0,
            "average_absences": 0.0,
            "average_g1": 0.0,
            "risk_rate": 0.0,
            "course_breakdown": {"math": 0, "portuguese": 0},
            "risk_by_course": {
                "math": {"at_risk": 0, "safe": 0},
                "portuguese": {"at_risk": 0, "safe": 0}
            },
            "risk_distribution": [],
            "factor_correlations": []
        }

    at_risk_students = db.query(models.Student).filter(models.Student.is_at_risk == True).count()
    safe_students = total_students - at_risk_students
    
    # Averages
    avg_absences = db.query(func.avg(models.Student.absences)).scalar() or 0.0
    avg_g1 = db.query(func.avg(models.Student.G1)).scalar() or 0.0
    
    # Course breakups
    math_total = db.query(models.Student).filter(models.Student.course == "math").count()
    portuguese_total = total_students - math_total
    
    math_risk = db.query(models.Student).filter(models.Student.course == "math", models.Student.is_at_risk == True).count()
    por_risk = db.query(models.Student).filter(models.Student.course == "portuguese", models.Student.is_at_risk == True).count()
    
    # Calculate Risk buckets: 0-20%, 20-40%, 40-60%, 60-80%, 80-100%
    risk_distribution = []
    ranges = [
        ("0-20%", 0.0, 0.2),
        ("20-40%", 0.2, 0.4),
        ("40-60%", 0.4, 0.6),
        ("60-80%", 0.6, 0.8),
        ("80-100%", 0.8, 1.0)
    ]
    
    for label, min_val, max_val in ranges:
        # Handling inclusion at boundary
        if max_val == 1.0:
            count = db.query(models.Student).filter(
                models.Student.risk_probability >= min_val,
                models.Student.risk_probability <= max_val
            ).count()
        else:
            count = db.query(models.Student).filter(
                models.Student.risk_probability >= min_val,
                models.Student.risk_probability < max_val
            ).count()
            
        # Get averages in this risk range for correlation insights
        avg_abs_range = db.query(func.avg(models.Student.absences)).filter(
            models.Student.risk_probability >= min_val,
            models.Student.risk_probability <= max_val
        ).scalar() or 0.0
        
        avg_study_range = db.query(func.avg(models.Student.studytime)).filter(
            models.Student.risk_probability >= min_val,
            models.Student.risk_probability <= max_val
        ).scalar() or 0.0
        
        avg_failures_range = db.query(func.avg(models.Student.failures)).filter(
            models.Student.risk_probability >= min_val,
            models.Student.risk_probability <= max_val
        ).scalar() or 0.0

        risk_distribution.append({
            "range": label,
            "student_count": count,
            "avg_absences": round(float(avg_abs_range), 1),
            "avg_studytime": round(float(avg_study_range), 2),
            "avg_failures": round(float(avg_failures_range), 2)
        })

    # Return structured stats
    return {
        "total_students": total_students,
        "at_risk_students": at_risk_students,
        "safe_students": safe_students,
        "average_absences": round(float(avg_absences), 2),
        "average_g1": round(float(avg_g1), 2),
        "risk_rate": round((at_risk_students / total_students) * 100, 2),
        "course_breakdown": {
            "math": math_total,
            "portuguese": portuguese_total
        },
        "risk_by_course": {
            "math": {
                "at_risk": math_risk,
                "safe": math_total - math_risk
            },
            "portuguese": {
                "at_risk": por_risk,
                "safe": portuguese_total - por_risk
            }
        },
        "risk_distribution": risk_distribution
    }
