import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal
from app import models, crud

db = SessionLocal()
try:
    total_in_db = db.query(models.Student).count()
    print(f"Total students directly in DB: {total_in_db}")
    
    # Query using CRUD
    items, total = crud.get_students(db, skip=0, limit=10)
    print(f"CRUD get_students returned total: {total}")
    print(f"CRUD get_students returned items count: {len(items)}")
    
    if len(items) > 0:
        print("Sample student in CRUD output:")
        print(f"  Code: {items[0].student_code}")
        print(f"  Name: {items[0].name}")
        print(f"  Risk Prob: {items[0].risk_probability}")
        print(f"  Is At Risk: {items[0].is_at_risk}")
    else:
        print("CRUD get_students returned no records!")
        
finally:
    db.close()
