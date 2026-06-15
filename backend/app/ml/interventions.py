from typing import List, Dict, Any

def generate_interventions(shap_explanations: List[Dict[str, Any]], course: str) -> List[Dict[str, str]]:
    """
    Generates a list of personalized interventions based on the top SHAP value contributors.
    """
    interventions = []
    
    # Filter features that increase risk (positive SHAP values)
    risk_drivers = [x for x in shap_explanations if x["shap_value"] > 0.02]
    
    course_name = "Mathematics" if course == "math" else "Portuguese"
    
    # Track which intervention categories we've added to avoid duplicates
    added_categories = set()
    
    for driver in risk_drivers:
        feature = driver["feature"]
        val = driver["value"]
        
        # 1. Absences
        if feature == "absences" and "absences" not in added_categories:
            interventions.append({
                "title": "Attendance Monitoring & Mentorship",
                "description": f"Student has had {int(val)} absences. Assign an academic mentor to check in daily, establish a mandatory catch-up timetable, and sign an attendance compliance contract."
            })
            added_categories.add("absences")
            
        # 2. Failures
        elif feature == "failures" and "failures" not in added_categories and val > 0:
            interventions.append({
                "title": f"Targeted Remedial Support ({course_name})",
                "description": f"Student has a history of {int(val)} past class failures. Enroll them in weekly remedial tutoring for {course_name} and provide additional foundation reviews."
            })
            added_categories.add("failures")
            
        # 3. Studytime
        elif feature == "studytime" and "studytime" not in added_categories and val <= 2:
            study_hours = {1: "< 2 hours", 2: "2 to 5 hours"}.get(int(val), "low")
            interventions.append({
                "title": "Structured Study Plan & Library Hall",
                "description": f"Weekly study time is low ({study_hours}). Help the student draft a weekly calendar, recommending at least 5-10 hours of self-study, and assign supervised study-hall hours."
            })
            added_categories.add("studytime")
            
        # 4. G1 Grade
        elif feature == "G1" and "G1" not in added_categories and val < 11:
            interventions.append({
                "title": "Midterm Grade Recovery Program",
                "description": f"Midterm score is critically low ({int(val)}/20). Require attendance in subject help desks and conduct a review of recent assignments to identify gaps."
            })
            added_categories.add("G1")
            
        # 5. Alcohol Consumption / Social Outings
        elif feature in ["Dalc", "Walc", "goout"] and "social" not in added_categories:
            interventions.append({
                "title": "Academic Advising & Social Counseling",
                "description": f"Social activities or habits are flagged as influencing risk (value: {int(val)}/5). Refer the student to campus counseling to discuss work-life balance and focus strategies."
            })
            added_categories.add("social")
            
        # 6. Traveltime
        elif feature == "traveltime" and "traveltime" not in added_categories and val >= 3:
            interventions.append({
                "title": "Commute Schedule Accommodation",
                "description": f"Long travel time to school (>30 mins) is impacting studies. Evaluate possibilities for transport assistance or online/remote study-pack alternatives."
            })
            added_categories.add("traveltime")
            
        # 7. Health
        elif feature == "health" and "health" not in added_categories and val <= 2:
            interventions.append({
                "title": "Student Health & Wellness Check",
                "description": f"Student reports poor health status ({int(val)}/5). Coordinate with the student wellness center to ensure they have the necessary medical support and academic extensions."
            })
            added_categories.add("health")
            
        # 8. Romantic Relationship distraction
        elif feature == "romantic" and "romantic" not in added_categories and val == 1:
            interventions.append({
                "title": "Peer-Led Study Group Referral",
                "description": "Personal relationships are impacting study consistency. Encourage joining peer-led study groups to maintain academic accountability."
            })
            added_categories.add("romantic")

    # Add a default intervention if no specific drivers were flagged, or if the list is short
    if len(interventions) == 0:
        interventions.append({
            "title": "Bi-Weekly Progress Advisor",
            "description": f"Schedule bi-weekly progress review meetings with the student's advisor to monitor performance and attendance in {course_name} and prevent academic regression."
        })
        
    # Always include a general oversight task
    if len(interventions) < 2:
        interventions.append({
            "title": "Monthly Faculty Review",
            "description": "Subject faculty to review homework submission consistency and conduct a monthly check-in on academic morale."
        })
        
    return interventions
