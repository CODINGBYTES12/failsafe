import os
import zipfile
import urllib.request
import pandas as pd
import numpy as np
import pickle
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score, precision_score, recall_score, f1_score
from xgboost import XGBClassifier
import shap

# Paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
MODELS_DIR = os.path.join(BASE_DIR, "models")
ZIP_URL = "https://archive.ics.uci.edu/ml/machine-learning-databases/00320/student.zip"
ZIP_PATH = os.path.join(DATA_DIR, "student.zip")

def download_data():
    os.makedirs(DATA_DIR, exist_ok=True)
    os.makedirs(MODELS_DIR, exist_ok=True)
    
    if not os.path.exists(os.path.join(DATA_DIR, "student-mat.csv")) or not os.path.exists(os.path.join(DATA_DIR, "student-por.csv")):
        print("Downloading UCI Student Performance Dataset...")
        urllib.request.urlretrieve(ZIP_URL, ZIP_PATH)
        print("Extracting zip file...")
        with zipfile.ZipFile(ZIP_PATH, 'r') as zip_ref:
            zip_ref.extractall(DATA_DIR)
        print("Dataset downloaded and extracted.")
    else:
        print("Dataset already exists.")

def preprocess_data():
    mat_path = os.path.join(DATA_DIR, "student-mat.csv")
    por_path = os.path.join(DATA_DIR, "student-por.csv")
    
    # Read files with sep=';' as specified by UCI dataset
    df_mat = pd.read_csv(mat_path, sep=';')
    df_mat['course'] = 'math'
    
    df_por = pd.read_csv(por_path, sep=';')
    df_por['course'] = 'portuguese'
    
    # Combine both datasets
    df = pd.concat([df_mat, df_por], ignore_index=True)
    
    # Define Target: G3 < 10 means Failed/At-Risk (1), G3 >= 10 means Passed (0)
    df['at_risk'] = (df['G3'] < 10).astype(int)
    
    # Define features to keep. We exclude G2 and G3.
    # We keep G1 as it is an early academic grade.
    categorical_cols = [
        'school', 'sex', 'address', 'famsize', 'Pstatus', 
        'Mjob', 'Fjob', 'reason', 'guardian', 
        'schoolsup', 'famsup', 'paid', 'activities', 
        'nursery', 'higher', 'internet', 'romantic', 'course'
    ]
    
    numeric_cols = [
        'age', 'Medu', 'Fedu', 'traveltime', 'studytime', 
        'failures', 'famrel', 'freetime', 'goout', 
        'Dalc', 'Walc', 'health', 'absences', 'G1'
    ]
    
    # Preprocess binary variables to 0/1, and one-hot encode nominals
    processed_df = pd.DataFrame()
    
    # 1. Numeric features
    for col in numeric_cols:
        processed_df[col] = df[col]
        
    # 2. Binary mappings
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
        processed_df[col] = df[col].map(mapping)
        
    # 3. Nominal multi-class features (one-hot encode)
    nominal_cols = ['Mjob', 'Fjob', 'reason', 'guardian']
    processed_df = pd.concat([processed_df, pd.get_dummies(df[nominal_cols], dtype=int)], axis=1)
    
    # Save the target
    y = df['at_risk']
    X = processed_df
    
    return X, y, df

def train_model():
    download_data()
    X, y, raw_df = preprocess_data()
    
    print(f"Dataset shape: {X.shape}")
    print(f"Class distribution:\n{y.value_counts(normalize=True)}")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Train XGBoost Classifier
    # scale_pos_weight adjusts for class imbalance
    ratio = (len(y_train) - sum(y_train)) / sum(y_train)
    model = XGBClassifier(
        n_estimators=100,
        max_depth=4,
        learning_rate=0.08,
        scale_pos_weight=ratio,
        random_state=42,
        eval_metric='logloss'
    )
    
    model.fit(X_train, y_train)
    
    # Evaluate
    y_pred = model.predict(X_test)
    y_pred_proba = model.predict_proba(X_test)[:, 1]
    
    accuracy = accuracy_score(y_test, y_pred)
    roc_auc = roc_auc_score(y_test, y_pred_proba)
    precision = precision_score(y_test, y_pred)
    recall = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    
    print("\nModel Evaluation Metrics:")
    print(f"Accuracy:  {accuracy:.4f}")
    print(f"ROC-AUC:   {roc_auc:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall:    {recall:.4f}")
    print(f"F1-Score:  {f1:.4f}")
    
    # Train SHAP Explainer
    print("\nInitializing SHAP TreeExplainer...")
    explainer = shap.TreeExplainer(model)
    
    # Save model, explainer, feature list, and training data sample for base reference
    model_data = {
        'model': model,
        'explainer': explainer,
        'feature_names': list(X.columns),
        'train_df_sample': X_train.head(100),  # Save a sample to compute base value
        'metrics': {
            'accuracy': accuracy,
            'roc_auc': roc_auc,
            'precision': precision,
            'recall': recall,
            'f1': f1
        }
    }
    
    model_save_path = os.path.join(MODELS_DIR, "student_risk_model.pkl")
    with open(model_save_path, 'wb') as f:
        pickle.dump(model_data, f)
        
    print(f"Model saved successfully to {model_save_path}")

if __name__ == "__main__":
    train_model()
