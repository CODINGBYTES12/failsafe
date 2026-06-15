import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import StudentDirectory from './pages/StudentDirectory';
import StudentDetail from './pages/StudentDetail';
import './App.css';

function App() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        background: '#0a0b10',
        color: '#94a3b8',
        fontFamily: 'sans-serif'
      }}>
        <div style={{
          border: '4px solid rgba(255, 255, 255, 0.1)',
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          borderLeftColor: '#7c3aed',
          animation: 'spin 1s linear infinite',
        }}></div>
        <span style={{ marginLeft: '16px' }}>Initializing Failsafe App...</span>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // If not logged in, render the login page
  if (!user) {
    return <Login />;
  }

  // Render the dashboard shell and active page
  return (
    <div className="app-container">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      
      <div className="main-content">
        {currentPage === 'dashboard' && (
          <Dashboard setCurrentPage={setCurrentPage} />
        )}
        
        {currentPage === 'students' && (
          <StudentDirectory 
            setCurrentPage={setCurrentPage} 
            setSelectedStudentId={setSelectedStudentId} 
          />
        )}
        
        {currentPage === 'student-detail' && (
          <StudentDetail 
            studentId={selectedStudentId} 
            setCurrentPage={setCurrentPage} 
          />
        )}
      </div>
    </div>
  );
}

export default App;
