from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="faculty", nullable=False)  # "faculty" or "hod"
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    student_code = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    course = Column(String, nullable=False)  # "math" or "portuguese"
    
    # Demographic / Household Features
    school = Column(String, nullable=False)  # GP or MS
    sex = Column(String, nullable=False)     # F or M
    age = Column(Integer, nullable=False)
    address = Column(String, nullable=False) # U or R
    famsize = Column(String, nullable=False) # GT3 or LE3
    Pstatus = Column(String, nullable=False) # T or A
    Medu = Column(Integer, nullable=False)
    Fedu = Column(Integer, nullable=False)
    Mjob = Column(String, nullable=False)
    Fjob = Column(String, nullable=False)
    reason = Column(String, nullable=False)
    guardian = Column(String, nullable=False)
    
    # Academic / Behavioral / Social Features
    traveltime = Column(Integer, nullable=False)
    studytime = Column(Integer, nullable=False)
    failures = Column(Integer, nullable=False)
    schoolsup = Column(String, nullable=False) # yes or no
    famsup = Column(String, nullable=False)    # yes or no
    paid = Column(String, nullable=False)      # yes or no
    activities = Column(String, nullable=False)# yes or no
    nursery = Column(String, nullable=False)   # yes or no
    higher = Column(String, nullable=False)    # yes or no
    internet = Column(String, nullable=False)  # yes or no
    romantic = Column(String, nullable=False)  # yes or no
    famrel = Column(Integer, nullable=False)
    freetime = Column(Integer, nullable=False)
    goout = Column(Integer, nullable=False)
    Dalc = Column(Integer, nullable=False)
    Walc = Column(Integer, nullable=False)
    health = Column(Integer, nullable=False)
    absences = Column(Integer, nullable=False)
    
    # Grades
    G1 = Column(Integer, nullable=False)       # Midterm grade
    G2 = Column(Integer, nullable=True)        # Second period grade (optional)
    G3 = Column(Integer, nullable=True)        # Final grade (optional target)
    
    # ML Outputs
    risk_probability = Column(Float, nullable=False)
    is_at_risk = Column(Boolean, nullable=False)
    shap_explanations = Column(JSON, nullable=True)  # Detailed SHAP values for UI visualizer
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    interventions = relationship("Intervention", back_populates="student", cascade="all, delete-orphan")

class Intervention(Base):
    __tablename__ = "interventions"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    status = Column(String, default="pending", nullable=False)  # "pending", "in_progress", "completed"
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    # Relationships
    student = relationship("Student", back_populates="interventions")
