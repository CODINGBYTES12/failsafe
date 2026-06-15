import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { Users, AlertTriangle, Clock, GraduationCap, Database, FileSpreadsheet } from 'lucide-react';

const Dashboard = ({ setCurrentPage }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { fetchWithAuth } = useAuth();

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetchWithAuth('/api/dashboard/stats');
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
        <div className="user-avatar" style={{ animation: 'spin 1.5s linear infinite', width: '40px', height: '40px' }}></div>
        <span style={{ marginLeft: '16px', color: '#94a3b8' }}>Loading dashboard analytics...</span>
      </div>
    );
  }

  // Fallback check if no students exist yet
  const hasData = stats && stats.total_students > 0;

  // Custom styling for animations
  const spinStyle = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;

  return (
    <div className="animate-fade-in" style={{ flex: 1 }}>
      <style>{spinStyle}</style>
      <Header 
        title="Predictive Risk Dashboard" 
        subtitle="Early student failure forecasting and explainable AI insights"
      />

      {!hasData ? (
        <div className="glass-panel empty-state" style={{ marginTop: '20px' }}>
          <div className="upload-icon-box" style={{ width: '80px', height: '80px', marginBottom: '10px' }}>
            <Database size={40} />
          </div>
          <h2>No Student Records Found</h2>
          <p style={{ maxWidth: '500px', margin: '0 auto 20px', color: '#94a3b8' }}>
            To generate risk predictions, explainable SHAP values, and personalized intervention checklists, upload a student dataset in CSV format.
          </p>
          <button className="btn btn-primary" onClick={() => setCurrentPage('students')}>
            <FileSpreadsheet size={18} />
            <span>Go to Student Directory to Upload</span>
          </button>
        </div>
      ) : (
        <>
          {/* Metrics Row */}
          <div className="dashboard-grid">
            <div className="glass-panel metric-card-container">
              <div className="metric-details">
                <span className="metric-title">Total Students</span>
                <span className="metric-value">{stats.total_students}</span>
                <span className="metric-trend" style={{ color: '#94a3b8' }}>
                  Across all courses
                </span>
              </div>
              <div className="metric-icon-box" style={{ background: 'rgba(124, 58, 237, 0.12)', color: '#7c3aed' }}>
                <Users size={24} />
              </div>
            </div>

            <div className="glass-panel metric-card-container">
              <div className="metric-details">
                <span className="metric-title">At-Risk Students</span>
                <span className="metric-value" style={{ color: '#f43f5e' }}>{stats.at_risk_students}</span>
                <span className="metric-trend" style={{ color: '#f43f5e', fontWeight: 600 }}>
                  {stats.risk_rate}% risk rate
                </span>
              </div>
              <div className="metric-icon-box" style={{ background: 'rgba(244, 63, 94, 0.12)', color: '#f43f5e' }}>
                <AlertTriangle size={24} />
              </div>
            </div>

            <div className="glass-panel metric-card-container">
              <div className="metric-details">
                <span className="metric-title">Avg. Absences</span>
                <span className="metric-value" style={{ color: '#f59e0b' }}>{stats.average_absences}</span>
                <span className="metric-trend" style={{ color: '#94a3b8' }}>
                  Days per semester
                </span>
              </div>
              <div className="metric-icon-box" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b' }}>
                <Clock size={24} />
              </div>
            </div>

            <div className="glass-panel metric-card-container">
              <div className="metric-details">
                <span className="metric-title">Avg. Midterm Grade</span>
                <span className="metric-value" style={{ color: '#10b981' }}>{stats.average_g1} <span style={{ fontSize: '1rem', color: '#64748b' }}>/ 20</span></span>
                <span className="metric-trend" style={{ color: '#94a3b8' }}>
                  First period (G1) exams
                </span>
              </div>
              <div className="metric-icon-box" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}>
                <GraduationCap size={24} />
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="charts-grid">
            {/* Risk Distribution Bar Chart */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Risk Distribution</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '24px' }}>Number of students mapped to predicted failure risk brackets</p>
              
              <div className="svg-chart-container">
                <svg viewBox="0 0 500 220" width="100%" height="100%">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                  <line x1="40" y1="70" x2="480" y2="70" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                  <line x1="40" y1="120" x2="480" y2="120" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                  <line x1="40" y1="170" x2="480" y2="170" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                  
                  {/* Axes */}
                  <line x1="40" y1="170" x2="480" y2="170" stroke="rgba(255,255,255,0.2)" />
                  
                  {/* Bar Rendering */}
                  {stats.risk_distribution.map((bucket, index) => {
                    const maxVal = Math.max(...stats.risk_distribution.map(b => b.student_count), 1);
                    const barHeight = (bucket.student_count / maxVal) * 130;
                    const x = 65 + index * 80;
                    const y = 170 - barHeight;
                    
                    // Colors
                    const colors = [
                      "url(#grad-safe)",
                      "url(#grad-safe-mod)",
                      "url(#grad-warning)",
                      "url(#grad-risk-mod)",
                      "url(#grad-danger)"
                    ];
                    const fill = colors[index];
                    
                    return (
                      <g key={bucket.range}>
                        {/* Gradients */}
                        <defs>
                          <linearGradient id="grad-safe" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" />
                            <stop offset="100%" stopColor="#059669" />
                          </linearGradient>
                          <linearGradient id="grad-safe-mod" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#34d399" />
                            <stop offset="100%" stopColor="#10b981" />
                          </linearGradient>
                          <linearGradient id="grad-warning" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f59e0b" />
                            <stop offset="100%" stopColor="#d97706" />
                          </linearGradient>
                          <linearGradient id="grad-risk-mod" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#fb7185" />
                            <stop offset="100%" stopColor="#f43f5e" />
                          </linearGradient>
                          <linearGradient id="grad-danger" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f43f5e" />
                            <stop offset="100%" stopColor="#e11d48" />
                          </linearGradient>
                        </defs>
                        {/* Bar */}
                        <rect 
                          x={x} 
                          y={y} 
                          width="40" 
                          height={barHeight} 
                          rx="4" 
                          fill={fill} 
                          opacity="0.85"
                          style={{ transition: 'all 0.5s ease' }}
                        />
                        {/* Count Text */}
                        <text x={x + 20} y={y - 8} fill="white" fontSize="10" textAnchor="middle" fontWeight="bold">
                          {bucket.student_count}
                        </text>
                        {/* Range Text */}
                        <text x={x + 20} y="190" fill="#94a3b8" fontSize="10" textAnchor="middle">
                          {bucket.range}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Attendance Correlation Chart */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Attendance vs. Risk</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '24px' }}>Average student absences per failure risk bucket</p>
              
              <div className="svg-chart-container">
                <svg viewBox="0 0 250 220" width="100%" height="100%">
                  {/* Grid Lines */}
                  <line x1="30" y1="20" x2="230" y2="20" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                  <line x1="30" y1="70" x2="230" y2="70" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                  <line x1="30" y1="120" x2="230" y2="120" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                  <line x1="30" y1="170" x2="230" y2="170" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                  
                  {/* Axes */}
                  <line x1="30" y1="170" x2="230" y2="170" stroke="rgba(255,255,255,0.2)" />
                  
                  {/* Line rendering */}
                  {(() => {
                    const maxAbs = Math.max(...stats.risk_distribution.map(b => b.avg_absences), 1);
                    const points = stats.risk_distribution.map((bucket, idx) => {
                      const x = 45 + idx * 40;
                      const y = 170 - (bucket.avg_absences / maxAbs) * 130;
                      return { x, y, val: bucket.avg_absences };
                    });
                    
                    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                    const areaD = `${pathD} L ${points[points.length - 1].x} 170 L ${points[0].x} 170 Z`;
                    
                    return (
                      <g>
                        <defs>
                          <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        {/* Area */}
                        <path d={areaD} fill="url(#area-grad)" />
                        {/* Line */}
                        <path d={pathD} fill="none" stroke="#7c3aed" strokeWidth="2.5" />
                        {/* Points */}
                        {points.map((p, idx) => (
                          <g key={idx}>
                            <circle cx={p.x} cy={p.y} r="4" fill="#7c3aed" stroke="white" strokeWidth="1" />
                            <text x={p.x} y={p.y - 8} fill="#94a3b8" fontSize="8" textAnchor="middle" fontWeight="600">
                              {p.val}d
                            </text>
                            <text x={p.x} y="190" fill="#64748b" fontSize="8" textAnchor="middle">
                              {stats.risk_distribution[idx].range}
                            </text>
                          </g>
                        ))}
                      </g>
                    );
                  })()}
                </svg>
              </div>
            </div>
          </div>

          {/* Bottom Breakdown Row */}
          <div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Course Distributions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 600 }}>Mathematics Course</span>
                    <span style={{ color: '#94a3b8' }}>{stats.course_breakdown.math} students</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                    <div 
                      style={{ 
                        width: `${stats.course_breakdown.math > 0 ? (stats.risk_by_course.math.at_risk / stats.course_breakdown.math) * 100 : 0}%`, 
                        background: 'var(--danger-gradient)' 
                      }} 
                    />
                    <div 
                      style={{ 
                        flex: 1, 
                        background: 'var(--success-gradient)' 
                      }} 
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', marginTop: '6px', color: '#64748b' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--danger)' }} />
                      At-Risk: {stats.risk_by_course.math.at_risk}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }} />
                      Safe: {stats.risk_by_course.math.safe}
                    </span>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 600 }}>Portuguese Course</span>
                    <span style={{ color: '#94a3b8' }}>{stats.course_breakdown.portuguese} students</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                    <div 
                      style={{ 
                        width: `${stats.course_breakdown.portuguese > 0 ? (stats.risk_by_course.portuguese.at_risk / stats.course_breakdown.portuguese) * 100 : 0}%`, 
                        background: 'var(--danger-gradient)' 
                      }} 
                    />
                    <div 
                      style={{ 
                        flex: 1, 
                        background: 'var(--success-gradient)' 
                      }} 
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', marginTop: '6px', color: '#64748b' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--danger)' }} />
                      At-Risk: {stats.risk_by_course.portuguese.at_risk}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }} />
                      Safe: {stats.risk_by_course.portuguese.safe}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Early Warning Thresholds</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', color: '#94a3b8' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span>Risk Definition:</span>
                  <span style={{ fontWeight: 600, color: 'white' }}>Final Grade G3 &lt; 10 / 20</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span>Target Class Flag:</span>
                  <span style={{ fontWeight: 600, color: 'white' }}>Risk Probability &ge; 50%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span>XGBoost Classification:</span>
                  <span style={{ fontWeight: 600, color: 'white' }}>Early Term Predictors Only</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '4px' }}>
                  <span>Explainable AI:</span>
                  <span style={{ fontWeight: 600, color: '#7c3aed' }}>SHAP Shapley Additive Values</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
