# Failsafe: Student Failure Risk Prediction & Early Intervention System

Failsafe is an early warning system designed for educational faculty and Heads of Departments (HODs) to proactively identify at-risk students, understand the underlying risk factors using Explainable AI (SHAP), and auto-generate customized intervention checklists (e.g., extra classes, advising, counseling) before final grades are settled.

---

## 🚀 Key Features

*   **Early Risk Prediction**: Leverages an **XGBoost Classifier** to analyze student demographics, study habits, absences, and midterm (G1) grades, predicting whether a student is at risk of failing (Final Grade G3 < 10/20) without relying on late-semester scores.
*   **Explainable AI (SHAP)**: Translates complex machine learning predictions into human-interpretable visualizations. For every student, SHAP force-plot metrics explain precisely which positive factors (e.g., absences, past failures) or negative factors (e.g., high study time) drove their specific risk rating.
*   **Dynamic Intervention Engine**: Auto-generates personalized checklists tailored to each student's top SHAP risk factors. Faculty can track progress (Pending, In Progress, Completed) and print action plans.
*   **Analytics Dashboard**: Visualizes class-wide risk distributions, absences-vs-risk correlations, and course breakdowns for department supervisors.
*   **Security & Upload**: Features JWT authentication for Faculty/HODs, role-based controls, and a robust CSV upload wizard mapping the UCI Student Performance format.

---

## 🛠️ Tech Stack

*   **Machine Learning**: Python, XGBoost, SHAP, scikit-learn, Pandas, NumPy
*   **Backend Services**: FastAPI, Uvicorn, SQLAlchemy ORM, SQLite (default, out-of-the-box local database) / PostgreSQL (via environment variable configuration)
*   **Frontend Dashboard**: React.js, Vite, Vanilla CSS (Premium Glassmorphic Dark Mode design), Lucide React (Icons), Custom interactive SVG data visualizations

---

## 📁 Repository Structure

```
failsafe/
├── backend/
│   ├── app/
│   │   ├── ml/                 # XGBoost + SHAP model wrappers
│   │   ├── router/             # Auth, Students, and Dashboard API endpoints
│   │   ├── config.py           # Application settings
│   │   ├── database.py         # SQLAlchemy engine setup
│   │   ├── models.py           # Database tables
│   │   ├── schemas.py          # Input/output validations
│   │   ├── auth.py             # Security and JWT helpers
│   │   └── main.py             # FastAPI application entrypoint
│   ├── scripts/
│   │   └── train.py            # Dataset downloader & XGBoost model trainer
│   └── requirements.txt        # Python backend packages
└── frontend/
    ├── src/
    │   ├── components/         # Shared dashboard wrappers
    │   ├── pages/              # Auth, Dashboard, Directory, and Detail views
    │   ├── context/            # Global Auth Context state
    │   ├── App.jsx             # SPA page router
    │   ├── main.jsx            # Mounting file
    │   ├── index.css           # Global design system variables & reset
    │   └── App.css             # Component-level styles
    └── package.json            # Node dependencies
```

---

## ⚙️ Setup and Installation

### Prerequisites
*   Python 3.10+
*   Node.js v18+

### 1. Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```

2.  Create and activate a virtual environment:
    *   **Windows**:
        ```bash
        python -m venv venv
        venv\Scripts\activate
        ```
    *   **macOS/Linux**:
        ```bash
        python3 -m venv venv
        source venv/bin/activate
        ```

3.  Install the required packages:
    ```bash
    pip install -r requirements.txt
    ```

4.  **Train the Machine Learning Model**:
    Run the training script. This script automatically downloads the UCI Student Performance Dataset, processes the cohorts, trains the XGBoost model, fits the SHAP TreeExplainer, and saves the serialized models:
    ```bash
    python scripts/train.py
    ```

5.  Start the FastAPI server:
    ```bash
    uvicorn app.main:app --reload
    ```
    The API will be available at `http://localhost:8000`. You can inspect the interactive OpenAPI docs at `http://localhost:8000/docs`.

### 2. Frontend Setup

1.  Open a new terminal and navigate to the frontend directory:
    ```bash
    cd frontend
    ```

2.  Install the npm dependencies:
    ```bash
    npm install
    ```

3.  Start the Vite development server:
    ```bash
    npm run dev
    ```
    The application will open in your browser at `http://localhost:5173`.

---

## 📝 How to Test

1.  **Register / Log In**: Open the web app, toggle the screen to sign up, enter your details, select your academic role, and sign in.
2.  **Upload Data**: Go to the **Student Directory** tab and click **Upload Student Data**.
3.  **Use the Raw Dataset**: You can upload the raw CSV files downloaded by the training script located at `backend/data/student-mat.csv` or `backend/data/student-por.csv`. The CSV parser automatically detects semicolons, handles the headers, generates random names for privacy, predicts failure risk, and builds action checklists.
4.  **View SHAP Insights**: Click the **Eye icon** or row for any student to view their detailed page. Here, you'll see a visualization showing exactly why they were flagged, and you can manage their interventions.
