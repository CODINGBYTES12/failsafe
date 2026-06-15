# Failsafe: Demo Video Recording Script & Walkthrough Plan

This document provides a step-by-step guide and voiceover script to help you record the required demo video showcasing the Failsafe application.

---

## 🎬 Video Overview
*   **Target Length**: 3–4 minutes
*   **Format**: Screen recording (using tools like OBS Studio, Zoom, or Windows Game Bar) + microphone voiceover.
*   **Preparation**: Ensure the backend is running (`uvicorn app.main:app`) and the frontend Vite server is running (`npm run dev`). Keep the dataset file (`backend/data/student-mat.csv` or `student-por.csv`) handy on your desktop or file explorer.

---

## 📹 Script & Walkthrough Segments

### Segment 1: Project Overview & Tech Stack (0:00 - 0:30)
*   **Visual**: Open the browser to the Failsafe Login screen (`http://localhost:5173`). Have the README file or the Failsafe homepage logo visible.
*   **Action**: Point your cursor to the logo.
*   **Voiceover**:
    > "Hello, everyone. Today, I'll be demonstrating **Failsafe**, a predictive student failure risk warning and early intervention system designed for faculty and department heads. In educational institutions, student struggles often go undetected until final semester results. Failsafe solves this by predicting failure risk mid-semester using demographic, behavioral, and midterm grades, explaining predictions with Explainable AI (SHAP), and auto-generating actionable intervention checklists."

---

### Segment 2: User Authentication & Role Selection (0:30 - 0:50)
*   **Visual**: Click on the "Sign Up" toggle link to show the registration form. Fill in a test name, email, and password. Select "Subject Faculty" or "Head of Department". Toggle back to "Sign In" and enter the credentials to log in.
*   **Action**: Log into the application.
*   **Voiceover**:
    > "Here, we see the premium glassmorphic login screen. Faculty and HODs can register and sign in securely. The application uses JWT authentication to safeguard student records and grant access based on roles."

---

### Segment 3: Dashboard & Empty State (0:50 - 1:15)
*   **Visual**: Upon logging in, show the empty state dashboard. Emphasize the clean dark mode styling.
*   **Action**: Hover over the "No Student Records Found" panel and the "Go to Student Directory" button, then click it to transition to the Student Directory.
*   **Voiceover**:
    > "Once logged in, we land on our predictive dashboard. Since we haven't loaded any data yet, the system shows an empty state prompting us to upload a student roster. Let's head over to the Student Directory."

---

### Segment 4: CSV Upload & ML Inference (1:15 - 1:55)
*   **Visual**: Click the "Upload Student Data" button to open the drag-and-drop modal. Drag the `student-por.csv` or `student-mat.csv` file into the dashed box. Click "Upload & Predict". Show the success message displaying the count of processed records.
*   **Action**: Upload the CSV and close the modal.
*   **Voiceover**:
    > "Here, in the Student Directory, I'll click 'Upload Student Data'. I can drag and drop a standard student roster CSV matching the UCI Student Performance dataset schema. Failsafe's smart CSV parser automatically detects delimiters, synthesizes names for student privacy, executes our XGBoost classifier, and generates SHAP values on the fly. As we see, the records have been processed and loaded."

---

### Segment 5: Student Directory & Risk Filters (1:55 - 2:25)
*   **Visual**: Show the populated student table. Show search functionality by typing a name (e.g., "Sophia") and filtering by course (Mathematics/Portuguese) and Risk Status (At-Risk/Safe).
*   **Action**: Filter by "At-Risk Only" to show flagged students.
*   **Voiceover**:
    > "Now, the directory lists all student records along with their midterm exam grades, absences, study hours, and their failure risk probability. We can search for specific students, filter by course subject, or sort by risk. For example, filtering by 'At-Risk Only' isolates students with a predicted failure probability of 50% or higher, allowing teachers to prioritize attention."

---

### Segment 6: Explaining Risk with Explainable AI (SHAP) (2:25 - 3:05)
*   **Visual**: Click the "Eye" button or row for an at-risk student (e.g., someone with 80% risk). Show their profile details on the left, and the **Explainable AI (SHAP) Insights** horizontal bar chart on the right.
*   **Action**: Hover over the red bars (positive SHAP pushing risk up) and green bars (negative SHAP pulling risk down).
*   **Voiceover**:
    > "Let's click on a high-risk student. Here, Failsafe provides full transparency using Explainable AI (SHAP). Instead of a black-box percentage, the SHAP waterfall bar chart explains exactly *why* this student is flagged. We see that high absences and low midterm grades are pulling the risk upwards in red, while their desire for higher education pulls the risk downwards in green. This makes predictions trustworthy and actionable."

---

### Segment 7: Personalized Interventions & Printing (3:05 - 3:45)
*   **Visual**: Scroll down to the **Personalized Intervention Plan** checklist. Click the checkboxes to toggle tasks (e.g. mark "Attendance Monitoring" as completed). Click the "Print Intervention Plan" button to show the print preview dialog.
*   **Action**: Toggle some checkmarks, show the print preview, and close it.
*   **Voiceover**:
    > "Below the SHAP analysis is the auto-generated Intervention Plan. The system maps the top SHAP risk drivers to tailored support actions. Since this student has high absences and low midterm grades, the system automatically prescribes an Attendance contract and Midterm recovery tutoring. Faculty can check these off as they are implemented, updating the database in real-time, or click 'Print' to export a clean physical copy of the study plan. Let's return to the dashboard."

---

### Segment 8: Aggregated Analytics Dashboard (3:45 - 4:15)
*   **Visual**: Go back to the Dashboard. Now it is populated with data. Show the metric cards, the custom SVG bar charts showing Risk Distribution, the Area chart showing Absences vs. Risk correlation, and the course breakdown.
*   **Action**: Hover over the charts and highlight how absences rise with higher risk.
*   **Voiceover**:
    > "Returning to our dashboard, we now have real-time aggregate statistics. We can see our overall cohort risk rate, average absences, and average midterm scores. The risk distribution bar chart categorizes students across risk bands, and the area chart clearly visualizes the strong correlation between average absences and failure risk. 

    > Failsafe empowers departments to transition from reactive grade reporting to proactive, transparent, and personalized student support. Thank you."

---

## 💡 Recording Tips
1.  **Resolution**: Record in 1080p for clear text visibility.
2.  **Audio**: Use a quiet room and a decent microphone. Speak clearly at a moderate pace.
3.  **Smooth Cursor**: Avoid sudden jerky mouse movements; move the mouse deliberately to draw attention to visual elements.
4.  **Local Dev Servers**: Keep the terminal windows minimized so only the browser is visible in your recording.
