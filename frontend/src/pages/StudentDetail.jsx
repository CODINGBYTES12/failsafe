import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { ArrowLeft, Check, Printer, ShieldAlert, AlertTriangle, Calendar, Star, HelpCircle, Heart, Home } from 'lucide-react';

const StudentDetail = ({ studentId, setCurrentPage }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const { fetchWithAuth } = useAuth();

  const loadStudentDetails = async () => {
    try {
      const res = await fetchWithAuth(`/api/students/${studentId}`);
      if (res.ok) {
        const data = await res.json();
        setStudent(data);
      }
    } catch (err) {
      console.error("Error loading student details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudentDetails();
  }, [studentId]);

  const handleToggleIntervention = async (interventionId, currentStatus) => {
    setUpdatingId(interventionId);
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    
    try {
      const res = await fetchWithAuth(`/api/students/interventions/${interventionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.ok) {
        // Update local state
        setStudent(prev => ({
          ...prev,
          interventions: prev.interventions.map(item => 
            item.id === interventionId ? { ...item, status: newStatus } : item
          )
        }));
      }
    } catch (err) {
      console.error("Error updating intervention:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
        <div className="user-avatar" style={{ animation: 'spin 1.5s linear infinite', width: '40px', height: '40px' }}></div>
        <span style={{ marginLeft: '16px', color: '#94a3b8' }}>Analyzing student SHAP values...</span>
      </div>
    );
  }

  if (!student) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
        <h3>Student profile not found.</h3>
        <button className="btn btn-secondary" style={{ marginTop: '20px' }} onClick={() => setCurrentPage('students')}>
          Back to Directory
        </button>
      </div>
    );
  }

  const riskPercentage = Math.round(student.risk_probability * 100);
  const initials = student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  // Helper to translate feature names to human-readable labels
  const getFeatureLabel = (featureName) => {
    const labels = {
      'G1': 'Midterm Grade (G1)',
      'absences': 'Absences Count',
      'failures': 'Past Failures Count',
      'studytime': 'Weekly Study Hours',
      'goout': 'Outings with Friends',
      'Dalc': 'Workday Alcohol',
      'Walc': 'Weekend Alcohol',
      'health': 'Health Status',
      'traveltime': 'School Commute Time',
      'romantic': 'Romantic Relationship',
      'internet': 'Home Internet Access',
      'higher': 'Desire for Higher Ed',
      'schoolsup': 'School Academic Support',
      'famsup': 'Family Academic Support',
      'paid': 'Extra Paid Tutoring',
      'freetime': 'Free Time After School',
      'famrel': 'Family Relationship Quality',
      'sex': 'Gender (Female)',
      'age': 'Age',
      'school': 'School (GP)',
      'address': 'Address (Urban)',
      'famsize': 'Family Size (>3)',
      'Pstatus': 'Parents Status (Together)',
      'nursery': 'Attended Nursery',
      'activities': 'Extracurriculars',
      'course': 'Course Subject (Math)'
    };
    return labels[featureName] || featureName.replace(/_/g, ' ');
  };

  // Helper to translate raw feature levels to descriptions
  const getFeatureValueDescription = (feature, val) => {
    if (feature === 'G1') return `${val} / 20`;
    if (feature === 'absences') return `${intVal(val)} days`;
    if (feature === 'failures') return `${intVal(val)} class(es)`;
    if (feature === 'studytime') {
      return {1: '< 2 hours', 2: '2 to 5 hours', 3: '5 to 10 hours', 4: '> 10 hours'}[intVal(val)] || `${val}/4`;
    }
    if (feature === 'traveltime') {
      return {1: '< 15 mins', 2: '15 - 30 mins', 3: '30 - 60 mins', 4: '> 60 mins'}[intVal(val)] || `${val}/4`;
    }
    if (feature in ['Dalc', 'Walc', 'health', 'goout', 'freetime', 'famrel']) {
      return {1: 'Very Low', 2: 'Low', 3: 'Moderate', 4: 'High', 5: 'Very High'}[intVal(val)] || `${val}/5`;
    }
    if (['schoolsup', 'famsup', 'paid', 'activities', 'nursery', 'higher', 'internet', 'romantic'].includes(feature)) {
      return val === 1 ? 'Yes' : 'No';
    }
    return val.toString();
  };

  const intVal = (val) => Math.round(val);

  return (
    <div className="animate-fade-in" style={{ flex: 1 }}>
      {/* Back button and Print options */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <button 
          className="btn btn-secondary btn-small" 
          onClick={() => setCurrentPage('students')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Directory</span>
        </button>

        <button 
          className="btn btn-secondary btn-small"
          onClick={handlePrint}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Printer size={16} />
          <span>Print Intervention Plan</span>
        </button>
      </div>

      <div className="profile-grid">
        {/* Left Column: Student Profile Details Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-panel profile-card">
            <div className="profile-avatar-large">
              {initials}
            </div>
            <div>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '4px' }}>{student.name}</h2>
              <span className={`badge ${student.is_at_risk ? 'badge-risk' : 'badge-safe'}`}>
                {student.is_at_risk ? 'At-Risk' : 'Safe'}
              </span>
            </div>

            <div style={{ width: '100%', borderTop: '1px solid var(--border-color)', paddingTop: '20px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
                Predicted Failure Risk
              </span>
              <div 
                style={{ 
                  fontSize: '2.5rem', 
                  fontWeight: 800, 
                  marginTop: '4px',
                  color: student.is_at_risk ? 'var(--danger)' : 'var(--success)'
                }}
              >
                {riskPercentage}%
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                {student.is_at_risk 
                  ? 'High probability of scoring G3 < 10/20' 
                  : 'High probability of passing (G3 ≥ 10/20)'}
              </p>
            </div>

            <div className="profile-details-list">
              <div className="profile-detail-row">
                <span className="profile-detail-label">Student Code:</span>
                <span className="profile-detail-value">{student.student_code}</span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Subject Course:</span>
                <span className="profile-detail-value" style={{ textTransform: 'capitalize' }}>
                  {student.course === 'math' ? 'Mathematics' : 'Portuguese'}
                </span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Age & Sex:</span>
                <span className="profile-detail-value">{student.age} yrs, {student.sex === 'F' ? 'Female' : 'Male'}</span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Absences Count:</span>
                <span className="profile-detail-value" style={{ color: student.absences > 8 ? 'var(--danger)' : 'white' }}>
                  {student.absences} days
                </span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Midterm Grade (G1):</span>
                <span className="profile-detail-value" style={{ color: student.G1 < 10 ? 'var(--danger)' : 'var(--success)' }}>
                  {student.G1} / 20
                </span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Past Failures:</span>
                <span className="profile-detail-value" style={{ color: student.failures > 0 ? 'var(--danger)' : 'white' }}>
                  {student.failures} class(es)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: SHAP explanations and Interventions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* SHAP Chart Panel */}
          <div className="glass-panel shap-container">
            <div className="shap-chart-header">
              <h3 className="shap-chart-title">Explainable AI (SHAP) Insights</h3>
              <div className="shap-legend">
                <div className="legend-item">
                  <span className="legend-color" style={{ background: 'var(--danger)' }}></span>
                  <span>Increases Risk</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color" style={{ background: 'var(--success)' }}></span>
                  <span>Decreases Risk</span>
                </div>
              </div>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '10px' }}>
              Shapley values show how each individual feature pulls the risk away from the dataset average (baseline).
            </p>

            <div className="shap-list">
              {student.shap_explanations && student.shap_explanations.map((exp, idx) => {
                const isPositive = exp.shap_value > 0;
                
                // To render a proportional bar, we find the max absolute SHAP value in the list
                const maxShap = Math.max(...student.shap_explanations.map(e => Math.abs(e.shap_value)), 0.1);
                
                // Bar width represents the percentage of maximum impact
                const barWidth = `${(Math.abs(exp.shap_value) / maxShap) * 50}%`;
                
                const absValue = Math.abs(exp.shap_value).toFixed(2);
                
                return (
                  <div key={idx} className="shap-row">
                    <div>
                      <div className="shap-feature-name">{getFeatureLabel(exp.feature)}</div>
                      <div className="shap-feature-value">Value: {getFeatureValueDescription(exp.feature, exp.value)}</div>
                    </div>
                    
                    <div className="shap-track">
                      <div className="shap-center-line"></div>
                      <div 
                        className={`shap-bar ${isPositive ? 'shap-bar-positive' : 'shap-bar-negative'}`}
                        style={{ 
                          width: barWidth,
                          // Center is at 50%. Positive moves right (starts at 50%). Negative moves left (ends at 50%, width goes left).
                          left: isPositive ? '50%' : 'auto',
                          right: isPositive ? 'auto' : '50%'
                        }}
                      />
                    </div>
                    
                    <div className={`shap-value-text ${isPositive ? 'positive' : 'negative'}`}>
                      {isPositive ? '+' : '-'}{absValue}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interventions Checkbox Panel */}
          <div className="glass-panel intervention-panel">
            <div className="intervention-title-area">
              <div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Personalized Intervention Plan</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Auto-generated target checklist to mitigate failure risk drivers</p>
              </div>
            </div>

            <div className="intervention-list">
              {student.interventions && student.interventions.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
                  No interventions required for this student.
                </div>
              ) : (
                student.interventions.map((task) => {
                  const isCompleted = task.status === 'completed';
                  const isUpdating = updatingId === task.id;
                  
                  return (
                    <div 
                      key={task.id} 
                      className={`intervention-item ${isCompleted ? 'completed' : ''}`}
                      style={{ opacity: isUpdating ? 0.6 : 1 }}
                    >
                      <div className="intervention-checkbox-box">
                        <div 
                          className={`intervention-checkbox ${isCompleted ? 'checked' : ''}`}
                          onClick={() => handleToggleIntervention(task.id, task.status)}
                        >
                          {isCompleted && <Check size={14} strokeWidth={3} />}
                        </div>
                      </div>
                      
                      <div className="intervention-content">
                        <span className="intervention-item-title">{task.title}</span>
                        <span className="intervention-item-desc">{task.description}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StudentDetail;
