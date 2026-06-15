import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { Search, Plus, Upload, X, Check, FileSpreadsheet, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

const StudentDirectory = ({ setCurrentPage, setSelectedStudentId }) => {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Query state
  const [search, setSearch] = useState('');
  const [course, setCourse] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Upload modal state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploadError, setUploadError] = useState('');

  const { fetchWithAuth, user } = useAuth();

  const loadStudents = async () => {
    setLoading(true);
    try {
      const skip = (page - 1) * limit;
      let url = `/api/students?skip=${skip}&limit=${limit}`;
      
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (course) url += `&course=${course}`;
      if (riskFilter !== '') url += `&is_at_risk=${riskFilter === 'true'}`;
      
      const res = await fetchWithAuth(url);
      if (res.ok) {
        const data = await res.json();
        setStudents(data.items);
        setTotal(data.total);
      }
    } catch (err) {
      console.error("Error loading students:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [search, course, riskFilter, page]);

  // Handle pagination
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= Math.ceil(total / limit)) {
      setPage(newPage);
    }
  };

  // Drag and drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.csv')) {
        setUploadFile(file);
      } else {
        setUploadError('Only CSV files are supported.');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith('.csv')) {
        setUploadFile(file);
      } else {
        setUploadError('Only CSV files are supported.');
      }
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    setUploading(true);
    setUploadError('');
    setUploadResult(null);

    const formData = new FormData();
    formData.append('file', uploadFile);

    try {
      const res = await fetchWithAuth('/api/students/upload', {
        method: 'POST',
        // Note: fetch automatically sets the correct Multipart Boundary if we do not specify Content-Type
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Failed to process file.');
      }

      const data = await res.json();
      setUploadResult(data);
      setUploadFile(null);
      // Reload current list
      loadStudents();
    } catch (err) {
      setUploadError(err.message || 'An error occurred during upload.');
    } finally {
      setUploading(false);
    }
  };

  const handleRowClick = (studentId) => {
    setSelectedStudentId(studentId);
    setCurrentPage('student-detail');
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="animate-fade-in" style={{ flex: 1 }}>
      <Header 
        title="Student Directory" 
        subtitle="Manage student cohort records and early term risk prediction scores"
      >
        {user && (user.role === 'faculty' || user.role === 'hod') && (
          <button className="btn btn-primary" onClick={() => setShowUploadModal(true)}>
            <Plus size={18} />
            <span>Upload Student Data</span>
          </button>
        )}
      </Header>

      <div className="glass-panel table-panel" style={{ marginTop: '20px' }}>
        {/* Controls Header */}
        <div className="table-header-controls">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search by code or name..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          <div className="filter-controls">
            <select 
              className="select-filter" 
              value={course}
              onChange={(e) => { setCourse(e.target.value); setPage(1); }}
            >
              <option value="">All Courses</option>
              <option value="math">Mathematics</option>
              <option value="portuguese">Portuguese</option>
            </select>

            <select 
              className="select-filter"
              value={riskFilter}
              onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Risk Statuses</option>
              <option value="true">At-Risk Only</option>
              <option value="false">Safe Only</option>
            </select>
          </div>
        </div>

        {/* Directory Table */}
        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
              Loading student directory records...
            </div>
          ) : students.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
              No students found matching current filters.
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Code</th>
                  <th>Name</th>
                  <th>Course</th>
                  <th>Absences</th>
                  <th>Study Time</th>
                  <th>Midterm (G1)</th>
                  <th>Failure Risk</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'center' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const riskPercentage = Math.round(student.risk_probability * 100);
                  return (
                    <tr key={student.id} onClick={() => handleRowClick(student.id)}>
                      <td style={{ fontWeight: 'bold' }}>{student.student_code}</td>
                      <td>{student.name}</td>
                      <td style={{ textTransform: 'capitalize' }}>{student.course}</td>
                      <td>{student.absences} days</td>
                      <td>{['< 2 hrs', '2 - 5 hrs', '5 - 10 hrs', '> 10 hrs'][student.studytime - 1]}</td>
                      <td>{student.G1} / 20</td>
                      <td style={{ fontWeight: 600, color: student.is_at_risk ? 'var(--danger)' : 'var(--success)' }}>
                        {riskPercentage}%
                      </td>
                      <td>
                        <span className={`badge ${student.is_at_risk ? 'badge-risk' : 'badge-safe'}`}>
                          {student.is_at_risk ? 'At-Risk' : 'Safe'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }} onClick={(e) => { e.stopPropagation(); handleRowClick(student.id); }}>
                        <button className="btn btn-secondary btn-small" style={{ padding: '6px' }}>
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Table Pagination */}
        <div className="table-pagination">
          <span className="pagination-text">
            Showing Page {page} of {totalPages} ({total} total students)
          </span>
          <div className="pagination-buttons">
            <button 
              className="btn btn-secondary btn-small" 
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
            >
              <ChevronLeft size={16} />
              <span>Prev</span>
            </button>
            <button 
              className="btn btn-secondary btn-small"
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* CSV Upload Modal */}
      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="modal-content glass-panel animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.4rem' }}>Upload Student Roster</h2>
              <button className="modal-close-btn" onClick={() => setShowUploadModal(false)}>
                <X size={20} />
              </button>
            </div>

            {uploadError && (
              <div style={{ background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#f43f5e', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px', textAlign: 'center' }}>
                {uploadError}
              </div>
            )}

            {uploadResult && (
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', padding: '16px', borderRadius: '8px', fontSize: '0.9rem', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', marginBottom: '4px' }}>
                  <Check size={18} />
                  <span>Roster Upload Successful!</span>
                </div>
                <p style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                  Successfully parsed CSV file. Records processed:
                </p>
                <ul style={{ fontSize: '0.8rem', paddingLeft: '20px', marginTop: '4px' }}>
                  <li>New students created: <strong>{uploadResult.added}</strong></li>
                  <li>Existing students updated: <strong>{uploadResult.updated}</strong></li>
                </ul>
              </div>
            )}

            <form onSubmit={handleUploadSubmit}>
              <div 
                className={`drag-drop-area ${dragActive ? 'drag-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('csv-file-input').click()}
              >
                <div className="upload-icon-box">
                  <Upload size={24} />
                </div>
                <div>
                  <p className="upload-title">Drag & Drop student roster CSV here</p>
                  <p className="upload-subtitle">or click to browse local files</p>
                </div>
                <input 
                  type="file" 
                  id="csv-file-input" 
                  style={{ display: 'none' }} 
                  accept=".csv"
                  onChange={handleFileChange}
                />
                
                {uploadFile && (
                  <div style={{ padding: '8px 12px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.85rem', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <FileSpreadsheet size={16} style={{ color: '#7c3aed' }} />
                    <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{uploadFile.name}</span>
                    <span style={{ color: '#94a3b8' }}>({(uploadFile.size / 1024).toFixed(1)} KB)</span>
                  </div>
                )}
              </div>

              <div className="template-link-box">
                <p style={{ color: '#64748b' }}>
                  File schema should map the <strong>UCI Student Performance</strong> attributes (age, traveltime, studytime, failures, schoolsup, famsup, paid, activities, nursery, higher, internet, romantic, absences, G1).
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                  onClick={() => { setShowUploadModal(false); setUploadFile(null); setUploadResult(null); setUploadError(''); }}
                >
                  Close
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 1 }}
                  disabled={!uploadFile || uploading}
                >
                  {uploading ? 'Processing File...' : 'Upload & Predict'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDirectory;
