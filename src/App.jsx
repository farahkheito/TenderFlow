import React, { useState, Suspense, lazy } from 'react';
import { ThemeProvider } from './context/ThemeContext';

// 🚀 Lazy loading pages for optimal initial bundle size
const LoginPage = lazy(() => import('./pages/LoginPage'));
const TendersDashboard = lazy(() => import('./features/manage-tenders/dashboard-page/TendersDashboard'));
const CommitteeDashboard = lazy(() => import('./features/manage-tenders/component/CommitteeDashboard'));

// Component fallback loader for smooth route transitions
const PageLoader = () => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    width: '100vw',
    backgroundColor: '#0F172A',
    color: '#38BDF8',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  }}>
    <div style={{
      width: '40px',
      height: '40px',
      border: '3px solid rgba(56, 189, 248, 0.2)',
      borderTopColor: '#38BDF8',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
      marginBottom: '16px'
    }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    <span style={{ fontSize: '0.95rem', fontWeight: '500' }}>Loading Portal...</span>
  </div>
);

export default function App() {
  // Session persistence check from localStorage upon page refresh
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });

  const userRole = localStorage.getItem('userRole');

  // Logout confirmation modal visibility state
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLoginSuccess = () => {
    localStorage.setItem('isLoggedIn', 'true');
    setIsLoggedIn(true);
  };

  // Request logout from sidebar
  const handleLogoutRequest = () => {
    setShowLogoutConfirm(true);
  };

  // Final confirm logout and clear session
  const confirmLogout = () => {
    localStorage.clear();
    window.location.hash = '';
    setIsLoggedIn(false);
    setShowLogoutConfirm(false);
  };

  // Cancel logout
  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  return (
    <ThemeProvider>
      <Suspense fallback={<PageLoader />}>
        {isLoggedIn ? (
          userRole === 'COMMITTEE' ? (
            <CommitteeDashboard onLogout={confirmLogout} />
          ) : (
            <TendersDashboard onLogout={handleLogoutRequest} />
          )
        ) : (
          <LoginPage onLoginSuccess={handleLoginSuccess} />
        )}

        {/* 🛑 Logout Confirmation Modal */}
        {showLogoutConfirm && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            fontFamily: 'inherit'
          }}>
            <div style={{
              backgroundColor: '#1E293B',
              padding: '28px',
              borderRadius: '16px',
              maxWidth: '420px',
              width: '90%',
              color: '#FFF',
              textAlign: 'center',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
              border: '1px solid #334155'
            }}>
              <h3 style={{ marginTop: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>Confirm Logout</h3>
              <p style={{ color: '#94A3B8', fontSize: '0.95rem', margin: '16px 0 24px 0', lineHeight: '1.5' }}>
                Are you sure you want to log out from the Publisher Dashboard?
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button
                  onClick={confirmLogout}
                  style={{
                    backgroundColor: '#EF4444',
                    color: '#FFF',
                    border: 'none',
                    padding: '10px 24px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '0.9rem'
                  }}>
                  Confirm Logout
                </button>
                <button
                  onClick={cancelLogout}
                  style={{
                    backgroundColor: '#334155',
                    color: '#94A3B8',
                    border: '1px solid #475569',
                    padding: '10px 24px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '0.9rem'
                  }}>
                  Cancel & Go Back
                </button>
              </div>
            </div>
          </div>
        )}
      </Suspense>
    </ThemeProvider>
  );
}