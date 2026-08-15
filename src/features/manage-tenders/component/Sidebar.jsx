import React, { useState, useEffect } from 'react';
import styles from '../dashboard-page/Dashboard.module.css';
import logo from '../../../assets/logo2.png';

export default function Sidebar({ onLogout, isOpen, onClose }) {
  const [currentHash, setCurrentHash] = useState(window.location.hash || '#dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash || '#dashboard');
      if (onClose) onClose();
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [onClose]);

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      {/* Backdrop overlay for mobile screen drawer */}
      {isOpen && (
        <div 
          className={styles.mobileBackdrop} 
          onClick={onClose} 
          aria-label="Close Mobile Navigation"
        />
      )}

      <aside className={`${styles.sidebar} ${isOpen ? styles['sidebar-open'] : ''}`}>
        {/* Mobile Header Close Button */}
        <div className={styles['sidebar-mobile-header']}>
          <button 
            className={styles['sidebar-close-btn']} 
            onClick={onClose}
            aria-label="Close Sidebar Menu"
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Header and Logo */}
        <div className={styles['sidebar-logo']}>
          <img src={logo} alt="TenderFlow Logo" className={styles.projectLogo} />
          <div className={styles['logo-text']}>
            <h2>TenderFlow</h2>
            <span className={styles['partnership-badge']}>Publisher Portal</span>
          </div>
        </div>

      {/* Navigation List */}
      <nav className={styles['sidebar-nav']}>
        <ul className={styles['nav-list']}>
          <li className={`${styles['nav-item']} ${currentHash === '#dashboard' ? styles.active : ''}`}>
            <a href="#dashboard" onClick={handleNavClick}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="3" y="3" width="7" height="9" rx="1" />
                <rect x="14" y="3" width="7" height="5" rx="1" />
                <rect x="14" y="12" width="7" height="9" rx="1" />
                <rect x="3" y="16" width="7" height="5" rx="1" />
              </svg>
              <span>Active Tenders</span>
            </a>
          </li>
          <li className={`${styles['nav-item']} ${currentHash === '#new-tender' ? styles.active : ''}`}>
            <a href="#new-tender" onClick={handleNavClick}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span>Create Tender</span>
            </a>
          </li>
          <li className={`${styles['nav-item']} ${currentHash === '#received-bids' ? styles.active : ''}`}>
            <a href="#received-bids" onClick={handleNavClick}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 022 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              <span>Received Bids</span>
            </a>
          </li>
          <li className={`${styles['nav-item']} ${currentHash === '#analytics' ? styles.active : ''}`}>
            <a href="#analytics" onClick={handleNavClick}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
              </svg>
              <span>Analytics</span>
            </a>
          </li>

          <li className={`${styles['nav-item']} ${currentHash === '#committees' ? styles.active : ''}`}>
            <a href="#committees" onClick={handleNavClick}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>Committees & Evaluation</span>
            </a>
          </li>

          <li className={`${styles['nav-item']} ${currentHash === '#settings' ? styles.active : ''}`}>
            <a href="#settings" onClick={handleNavClick}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Settings</span>
            </a>
          </li>
          
        </ul>
      </nav>

      {/* Footer User Info */}
      <div className={styles['sidebar-footer']}>
        <div className={styles['footer-user']}>
          <div className={styles.avatar}>N</div>
          <div className={styles['user-info']}>
            <span className={styles['user-role']}>Verified Partner</span>
            <span className={styles['user-name']}>Namaa Co.</span>
          </div>
        </div>
        <button 
          className={styles['logout-btn']} 
          title="Logout"
          onClick={onLogout}
        >
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  </>
  );
}