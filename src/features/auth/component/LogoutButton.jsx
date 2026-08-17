import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useLogout } from '../hooks/useLogout';

export default function LogoutButton({ onLogout, className }) {
  const { t } = useTranslation();
  const { handleLogout, isLoggingOut } = useLogout({ onLogoutSuccess: onLogout });
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    handleLogout();
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  // محتوى نافذة التأكيد المترجمة والمتموضعة في منتصف الشاشة
  const modalContent = showLogoutConfirm && (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(15, 23, 42, 0.75)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 99999,
      fontFamily: 'inherit'
    }}>
      <div style={{
        backgroundColor: '#1E293B',
        padding: '32px 28px',
        borderRadius: '20px',
        maxWidth: '420px',
        width: '90%',
        color: '#FFF',
        textAlign: 'center',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        border: '1px solid #334155'
      }}>
        <h3 style={{ marginTop: 0, fontSize: '1.35rem', fontWeight: 'bold' }}>
          {t('logout_modal.title', 'تأكيد تسجيل الخروج')}
        </h3>
        <p style={{ color: '#94A3B8', fontSize: '0.95rem', margin: '16px 0 28px 0', lineHeight: '1.6' }}>
          {t('logout_modal.message', 'هل أنت تأكد من أنك تريد تسجيل الخروج؟')}
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            onClick={confirmLogout}
            style={{
              backgroundColor: '#EF4444',
              color: '#FFF',
              border: 'none',
              padding: '11px 24px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.9rem',
              transition: 'background-color 0.2s'
            }}>
            {t('logout_modal.confirm', 'تأكيد الخروج')}
          </button>
          <button
            onClick={cancelLogout}
            style={{
              backgroundColor: '#334155',
              color: '#CBD5E1',
              border: '1px solid #475569',
              padding: '11px 24px',
              borderRadius: '10px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.9rem',
              transition: 'background-color 0.2s'
            }}>
            {t('logout_modal.cancel', 'إلغاء')}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button 
        className={className} 
        title={t('sidebar.logout', 'تسجيل الخروج')}
        onClick={() => setShowLogoutConfirm(true)}
        disabled={isLoggingOut}
      >
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        <span>
          {isLoggingOut 
            ? t('auth.logging_out', 'جاري الخروج...') 
            : t('sidebar.logout', 'تسجيل الخروج')
          }
        </span>
      </button>

      {/* إظهار نافذة واحدة فقط مبنية فوق الـ body مباشرة */}
      {showLogoutConfirm && createPortal(modalContent, document.body)}
    </>
  );
}