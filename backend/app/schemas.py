from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- Token Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str
    username: str
    role: str
    full_name: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

# --- User Schemas ---
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=1)
    role: str = Field("faculty", pattern="^(faculty|hod)$")

class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    full_name: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Intervention Schemas ---
class InterventionBase(BaseModel):
    title: str
    description: str
    status: str = "pending"

class InterventionCreate(BaseModel):
    title: str
    description: str

class InterventionUpdate(BaseModel):
    status: str = Field(..., pattern="^(pending|in_progress|completed)$")

class InterventionResponse(BaseModel):
    id: int
    student_id: int
    title: str
    description: str
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Student Schemas ---
class StudentBase(BaseModel):
    student_code: str
    name: str
    course: str  # "math" or "portuguese"
    
    # Demographics
    school: str = Field(..., pattern="^(GP|MS)$")
    sex: str = Field(..., pattern="^(F|M)$")
    age: int = Field(..., ge=15, le=22)
    address: str = Field(..., pattern="^(U|R)$")
    famsize: str = Field(..., pattern="^(GT3|LE3)$")
    Pstatus: str = Field(..., pattern="^(T|A)$")
    Medu: int = Field(..., ge=0, le=4)
    Fedu: int = Field(..., ge=0, le=4)
    Mjob: str
    Fjob: str
    reason: str
    guardian: str
    
    # Habits / Environment
    traveltime: int = Field(..., ge=1, le=4)
    studytime: int = Field(..., ge=1, le=4)
    failures: int = Field(..., ge=0, le=4)
    schoolsup: str = Field(..., pattern="^(yes|no)$")
    famsup: str = Field(..., pattern="^(yes|no)$")
    paid: str = Field(..., pattern="^(yes|no)$")
    activities: str = Field(..., pattern="^(yes|no)$")
    nursery: str = Field(..., pattern="^(yes|no)$")
    higher: str = Field(..., pattern="^(yes|no)$")
    internet: str = Field(..., pattern="^(yes|no)$")
    romantic: str = Field(..., pattern="^(yes|no)$")
    famrel: int = Field(..., ge=1, le=5)
    freetime: int = Field(..., ge=1, le=5)
    goout: int = Field(..., ge=1, le=5)
    Dalc: int = Field(..., ge=1, le=5)
    Walc: int = Field(..., ge=1, le=5)
    health: int = Field(..., ge=1, le=5)
    absences: int = Field(..., ge=0, le=100)
    
    # Grades
    G1: int = Field(..., ge=0, le=20)
    G2: Optional[int] = Field(None, ge=0, le=20)
    G3: Optional[int] = Field(None, ge=0, le=20)

class StudentCreate(StudentBase):
    pass

class StudentResponse(StudentBase):
    id: int
    risk_probability: float
    is_at_risk: bool
    shap_explanations: Optional[List[Dict[str, Any]]] = None  # [{feature, shap_value, feature_value}]
    created_at: datetime
    interventions: List[InterventionResponse] = []

    class Config:
        from_attributes = True

# --- Dashboard Stats Schemas ---
class DashboardOverview(BaseModel):
    total_students: int
    at_risk_students: int
    safe_students: int
    average_absences: float
    average_g1: float
    risk_rate: float
    course_breakdown: Dict[str, int]
    risk_by_course: Dict[str, Dict[str, int]]

class StudentListResponse(BaseModel):
    items: List[StudentResponse]
    total: int
