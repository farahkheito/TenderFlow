import { useState } from 'react';

export function useLogout({ onLogoutSuccess } = {}) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      // إزالة بيانات الجلسة والمستخدم
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.clear();

      // استدعاء دالة النجاح للقيام بالتوجيه إلى صفحة تسجيل الدخول
      if (onLogoutSuccess) {
        onLogoutSuccess();
      }
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return { handleLogout, isLoggingOut };
}