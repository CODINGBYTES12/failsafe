import os
import pickle
import pandas as pd
import numpy as np
from typing import Dict, Any, List, Tuple

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL_PATH = os.path.join(BASE_DIR, "models", "student_risk_model.pkl")

# Global variables to store loaded models
_model = None
_explainer = None
_feature_names = None
_train_sample = None
_metrics = None

def load_ml_model():
    global _model, _explainer, _feature_names, _train_sample, _metrics
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Trained model not found at {MODEL_PATH}. "
            f"Please run the data preparation and training script: python backend/scripts/train.py"
        )
    
    with open(MODEL_PATH, 'rb') as f:
        model_data = pickle.load(f)
        
    _model = model_data['model']
    _explainer = model_data['explainer']
    _feature_names = model_data['feature_names']
    _train_sample = model_data['train_df_sample']
    _metrics = model_data['metrics']
    print(f"ML Model and SHAP Explainer loaded successfully from {MODEL_PATH}")

def preprocess_student_dict(student_dict: Dict[str, Any]) -> pd.DataFrame:
    """
    Transforms a student record dict (matching Student DB fields)
    into the exact feature dataframe expected by XGBoost.
    """
    if _feature_names is None:
        load_ml_model()
        
    # Initialize all training features to 0
    encoded_record = {feat: 0 for feat in _feature_names}
    
    # 1. Map Numeric Fields
    numeric_cols = [
        'age', 'Medu', 'Fedu', 'traveltime', 'studytime', 
        'failures', 'famrel', 'freetime', 'goout', 
        'Dalc', 'Walc', 'health', 'absences', 'G1'
    ]
    for col in numeric_cols:
        if col in student_dict and student_dict[col] is not None:
            encoded_record[col] = float(student_dict[col])
            
    # 2. Map Binary Fields (matching the training pipeline mapping)
    binary_mappings = {
        'school': {'GP': 1, 'MS': 0},
        'sex': {'F': 1, 'M': 0},
        'address': {'U': 1, 'R': 0},
        'famsize': {'GT3': 1, 'LE3': 0},
        'Pstatus': {'T': 1, 'A': 0},
        'schoolsup': {'yes': 1, 'no': 0},
        'famsup': {'yes': 1, 'no': 0},
        'paid': {'yes': 1, 'no': 0},
        'activities': {'yes': 1, 'no': 0},
        'nursery': {'yes': 1, 'no': 0},
        'higher': {'yes': 1, 'no': 0},
        'internet': {'yes': 1, 'no': 0},
        'romantic': {'yes': 1, 'no': 0},
        'course': {'math': 1, 'portuguese': 0}
    }
    
    for col, mapping in binary_mappings.items():
        if col in student_dict and student_dict[col] is not None:
            val = student_dict[col]
            encoded_record[col] = mapping.get(val, 0)
            
    # 3. Map Nominal One-Hot Encoded Fields
    nominal_cols = ['Mjob', 'Fjob', 'reason', 'guardian']
    for col in nominal_cols:
        if col in student_dict and student_dict[col] is not None:
            val = student_dict[col]
            # e.g., Mjob = "teacher" -> Mjob_teacher = 1
            feat_name = f"{col}_{val}"
            if feat_name in encoded_record:
                encoded_record[feat_name] = 1
                
    # Create DataFrame ordered by feature names
    df = pd.DataFrame([encoded_record])
    return df

def predict_risk(student_dict: Dict[str, Any]) -> Tuple[float, bool, List[Dict[str, Any]]]:
    """
    Predicts the failure risk probability, risk flag, and SHAP values for a student.
    """
    if _model is None:
        load_ml_model()
        
    df = preprocess_student_dict(student_dict)
    
    # Predict probability
    risk_proba = float(_model.predict_proba(df)[0, 1])
    is_at_risk = risk_proba >= 0.5
    
    # Calculate SHAP values
    shap_values = _explainer.shap_values(df)
    
    # Gracefully handle shap return format differences
    if isinstance(shap_values, list):
        # TreeExplainer on binary class can return a list of [shap_class_0, shap_class_1]
        shap_values = shap_values[1]
    if len(shap_values.shape) > 1 and shap_values.shape[0] == 1:
        shap_values = shap_values[0]
        
    # Zip feature names, values, and SHAP values
    shap_list = []
    
    # Mapping readable labels for feature values where appropriate
    for i, col in enumerate(_feature_names):
        shap_val = float(shap_values[i])
        raw_val = df.iloc[0][col]
        
        # Don't send features with negligible SHAP values to save space
        if abs(shap_val) < 0.005:
            continue
            
        shap_list.append({
            "feature": col,
            "shap_value": shap_val,
            "value": float(raw_val)
        })
        
    # Sort by absolute SHAP impact (magnitude of influence)
    shap_list.sort(key=lambda x: abs(x["shap_value"]), reverse=True)
    
    return risk_proba, is_at_risk, shap_list

def get_model_metrics():
    if _metrics is None:
        load_ml_model()
    return _metrics
