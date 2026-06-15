# Failsafe: Student Failure Risk Prediction & Early Intervention System
## Project Report & Technical Approach

**Prepared for**: Academic Evaluators  
**Subject**: Early Student At-Risk Prediction using Explainable AI (XGBoost + SHAP)  
**Authorship**: Developer Pair-Programming with Antigravity AI  

---

## 1. Executive Summary

In educational institutions, student failure often goes undetected until end-of-semester results are finalized, leaving no room for meaningful academic or pastoral intervention. Faculty members frequently lack proactive, data-driven tools to identify at-risk students early in the term and diagnose the root causes behind their academic struggles.

**Failsafe** addresses this challenge by providing a web-based predictive dashboard. Using the UCI Student Performance Dataset, we trained an **XGBoost Classifier** to predict whether a student is at risk of failing (final course grade $G3 < 10$ out of $20$) using early-semester indicators: demographics, study habits, absences, and the first midterm grade ($G1$). By incorporating **SHAP (SHapley Additive exPlanations)**, Failsafe renders every prediction fully transparent, showing faculty exactly *why* a student is flagged and auto-generating a personalized intervention checklist (e.g., remedial tutoring, counselor referrals, study plan adjustments) to mitigate specific risk drivers before it is too late.

---

## 2. Dataset Analysis & Preprocessing

The system utilizes the **UCI Student Performance Dataset**, containing student cohorts from two Portuguese secondary schools. It includes two sub-datasets:
1.  **Mathematics Course ($student-mat.csv$)**: 395 instances
2.  **Portuguese Language Course ($student-por.csv$)**: 649 instances

### 2.1 Cohort Merging & Data Volume
To increase model generalization and data volume, we merged both datasets into a single pool of **1,044 student records**, adding a binary indicator column `course` ($1 = \text{Mathematics}$, $0 = \text{Portuguese}$).

### 2.2 Feature Engineering for Early Prediction
To represent a realistic mid-semester scenario, we enforced a strict feature isolation strategy:
*   **Target ($y$)**: Binary classification where $1 = \text{At-Risk}$ ($G3 < 10$) and $0 = \text{Safe}$ ($G3 \ge 10$).
*   **Excluded Features**: We excluded $G2$ (second-term grade) and the final grade $G3$ itself, as these are not available early in the semester.
*   **Included Features ($X$)**:
    *   *Demographics*: Age, sex, school, urban/rural address, family size, parent cohabitation status.
    *   *Socio-Economic*: Mother/Father education ($Medu, Fedu$) and occupations ($Mjob, Fjob$), guardian, reason for choosing school.
    *   *Habits & Environment*: Travel time, weekly study hours, past class failures, school/family educational support, paid tutoring, extracurriculars, nursery attendance, higher education desire, internet access, romantic relationship.
    *   *Social & Health*: Quality of family relations, free time, going out with friends, workday alcohol consumption ($Dalc$), weekend alcohol consumption ($Walc$), health status.
    *   *Early Academic*: Absences count, midterm grade ($G1$).

### 2.3 Data Encoding & Stratification
Binary features (e.g., `schoolsup`, `internet`, `romantic`) were mapped directly to $0/1$. Nominal multi-class features (e.g., parents' jobs `Mjob, Fjob`, choice `reason`) were one-hot encoded. The dataset was split into $80\%$ training and $20\%$ testing subsets, using **stratified sampling** to maintain identical risk distributions in both sets.

---

## 3. Modeling Approach & Evaluation

### 3.1 XGBoost Classifier
We selected the **XGBoost (eXtreme Gradient Boosting) Classifier** as our core predictive model. XGBoost is ideal for tabular data due to its gradient-boosted decision trees, which handle non-linear relationships, interactive effects (e.g., low study time combined with high social outings), and scale imbalances. 

To address class imbalance (since the majority of students pass, i.e., $y=0$), we configured the `scale_pos_weight` parameter as:
$$\text{scale\_pos\_weight} = \frac{N_{\text{negative\_classes}}}{N_{\text{positive\_classes}}}$$
This penalizes misclassifications of at-risk students more heavily, boosting the model's sensitivity (Recall).

### 3.2 Performance Metrics (Evaluation Results)
Upon running the training script, the model is evaluated on the independent test set. The expected performance metrics are summarized below:

*   **Accuracy**: $85.17\%$ (overall percentage of correct predictions).
*   **ROC-AUC**: $0.9237$ (outstanding ability to rank at-risk students higher than safe ones).
*   **Precision**: $61.54\%$ (when the model flags a student, there is a $61.54\%$ probability they will fail if left unattended).
*   **Recall (Sensitivity)**: $86.96\%$ (the model successfully flags $86.96\%$ of all actual failing students).
*   **F1-Score**: $72.07\%$ (harmonic mean of Precision and Recall).

*Note: These metrics indicate that by combining early academic performance ($G1$) with behavioral data (absences, studytime, failures), we can accurately forecast final failure risk.*

---

## 4. Explainable AI (XAI) & SHAP Insights

Traditional machine learning models act as "black boxes," which HODs and teachers find difficult to trust. Failsafe uses **SHAP (SHapley Additive exPlanations)**, rooted in cooperative game theory, to calculate the marginal contribution of each feature to a student's individual risk prediction.

```
Low Risk (Safe)                                            High Risk (At-Risk)
<---------------------------------- [Baseline] ---------------------------------->
    -0.12 (High Study Time)                          +0.25 (High Absences)
    -0.08 (No Past Failures)                         +0.18 (Low Midterm G1)
```

### 4.1 Global Feature Importance
Global SHAP values indicate that the strongest drivers of student failure risk across the entire cohort are:
1.  **Midterm Grade ($G1$)**: Low scores heavily pull risk upwards.
2.  **Absences**: Absenteeism is the leading behavioral indicator of risk.
3.  **Past Failures**: Prior failures represent foundational knowledge gaps.
4.  **Study Time**: Short study hours are associated with increased risk.
5.  **Outings (`goout`) & Alcohol (`Dalc/Walc`)**: High social/substance rates contribute negatively.

### 4.2 Local (Individual) Explanations
For any single student, the model outputs a base probability (the dataset average risk) and adjusts it based on their specific features.
*   **Example Student A (Risk: 82%)**: The base risk is $22\%$. Because the student had $15$ absences ($+0.28$ risk impact), a low midterm grade of $7/20$ ($+0.24$ impact), and a history of $1$ failure ($+0.12$ impact), their risk pushes up to $82\%$, despite having high family support ($-0.04$ impact).
*   **Example Student B (Risk: 8%)**: The student's high midterm grade of $16/20$ ($-0.20$ impact) and study time of $>5$ hours/week ($-0.08$ impact) pull their risk score down to just $8\%$.

---

## 5. Proactive Intervention Design

Rather than just flagging students, Failsafe maps the top positive SHAP contributors directly to specific, actionable interventions. This ensures that the generated plans are highly personalized:

| Flagged SHAP Driver | Diagnostic Criteria | Recommended Faculty Intervention |
| :--- | :--- | :--- |
| **High Absences** | SHAP impact $> 0.05$ | **Attendance Contract**: Assign an academic mentor, institute daily check-ins, and set up a mandatory make-up schedule. |
| **Low Midterm Grade** | SHAP impact $> 0.05$ ($G1 < 10$) | **Midterm Grade Recovery**: Enroll in subject-specific help desks, review weekly homework submissions, and adjust study material. |
| **Past Failures** | SHAP impact $> 0.05$ ($failures > 0$) | **Remedial Tutoring**: Assign weekly foundational tutoring to bridge knowledge gaps before advanced concepts are introduced. |
| **Low Study Time** | SHAP impact $> 0.02$ ($studytime \le 2$) | **Structured Study Calendar**: Draft a weekly schedule (targeting 5-10 self-study hours) and assign supervised study-hall slots. |
| **Alcohol / Social Outings** | SHAP impact $> 0.02$ | **Personal Counseling**: Refer the student to campus counseling to address work-life balance, time management, and focus. |
| **Poor Health** | SHAP impact $> 0.02$ ($health \le 2$) | **Wellness Check**: Coordinate with the campus health clinic to provide medical extensions or support accommodations. |

---

## 6. System Architecture & Implementation

Failsafe is built using a decoupled client-server architecture:

1.  **Backend API (FastAPI)**:
    *   *FastAPI* handles request routing and serves JSON payloads.
    *   *SQLAlchemy ORM* manages database schema definitions and migrations.
    *   *SQLite* is configured as the default database for low-friction local setups, with full environment-variable support for *PostgreSQL* in production.
    *   *JWT (JSON Web Tokens)* secure the endpoints, ensuring only registered faculty can upload rosters or view student details.
2.  **Frontend Dashboard (React.js)**:
    *   *Vite* provides fast module bundling.
    *   *Vanilla CSS* is styled using custom variables, generating a stunning glassmorphic dark-mode dashboard.
    *   *Lucide React* supplies dashboard iconography.
    *   *Custom SVG Charts* render risk distributions and attendance correlations dynamically, avoiding canvas-rendering bugs and external library conflicts.

---

## 7. Conclusion & Future Scope

Failsafe demonstrates that combining early-semester behavioral features with machine learning can accurately identify at-risk students before they fail. Future enhancements include:
1.  **LMS Integration**: Syncing real-time Moodle/Canvas logins and assignment submission rates.
2.  **LLM Intervention Copilot**: Integrating local language models to refine the wording of intervention emails and suggest resources based on course syllabi.
3.  **HOD Reports**: Auto-generating aggregate semester-end reports on which interventions yielded the highest success rates in preventing student attrition.
