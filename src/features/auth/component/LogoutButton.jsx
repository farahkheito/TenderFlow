import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLogout } from '../hooks/useLogout';

export default function LogoutButton({ onLogout, className }) {
  const { t } = useTranslation();
  const { handleLogout, isLoggingOut } = useLogout({ onLogoutSuccess: onLogout });

  return (
    <button 
      className={className} 
      title={t('sidebar.logout')}
      onClick={handleLogout}
      disabled={isLoggingOut}
    >
      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
      <span>{isLoggingOut ? '...' : t('sidebar.logout')}</span>
    </button>
  );
}