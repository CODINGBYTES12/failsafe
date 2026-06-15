from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .router import auth, students, dashboard
from .ml.model import load_ml_model
from .config import settings

# Create database tables automatically
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Failsafe: Early Student Failure Prediction and Explainable AI Intervention System",
    version="1.0.0"
)

# CORS configuration
origins = [
    "http://localhost:5173", # React Vite server
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load machine learning model on startup
@app.on_event("startup")
def startup_event():
    try:
        load_ml_model()
    except Exception as e:
        print("\n" + "="*80)
        print("WARNING: ML model could not be loaded on startup!")
        print(f"Error: {e}")
        print("Please run the training script: python backend/scripts/train.py")
        print("="*80 + "\n")

# Include routers
app.include_router(auth.router)
app.include_router(students.router)
app.include_router(dashboard.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Failsafe Student Risk Prediction API"}
