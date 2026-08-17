import React, { useState, Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  
  // Session persistence check from localStorage upon page refresh
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });

  const userRole = localStorage.getItem('userRole');

  const handleLoginSuccess = () => {
    localStorage.setItem('isLoggedIn', 'true');
    setIsLoggedIn(true);
  };

  // Final logout execution passed down to components
  const handleLogout = () => {
    localStorage.clear();
    window.location.hash = '';
    setIsLoggedIn(false);
  };

  return (
    <ThemeProvider>
      <Suspense fallback={<PageLoader />}>
        {isLoggedIn ? (
          userRole === 'COMMITTEE' ? (
            <CommitteeDashboard onLogout={handleLogout} />
          ) : (
            <TendersDashboard onLogout={handleLogout} />
          )
        ) : (
          <LoginPage onLoginSuccess={handleLoginSuccess} />
        )}
      </Suspense>
    </ThemeProvider>
  );
}