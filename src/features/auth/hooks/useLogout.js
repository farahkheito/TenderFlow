import { useState } from 'react';

export function useLogout({ onLogoutSuccess } = {}) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(null);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      // 1. مسح البيانات والتوكن المحفوظة محلياً
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.clear();

      // 2. مستقبلاً: استدعاء API التسجيل للخروج هنا
      // await api.post('/auth/logout');

      if (onLogoutSuccess) {
        onLogoutSuccess();
      }
    } catch (err) {
      setLogoutError(err.message || 'حدث خطأ أثناء تسجيل الخروج');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return {
    handleLogout,
    isLoggingOut,
    logoutError
  };
}