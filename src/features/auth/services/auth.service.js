import axios from 'axios';

// الرابط الأساسي للباك إند
const BASE_URL = 'https://unprotractive-hyperpyretic-zonia.ngrok-free.dev';

// إنشاء إنستانس مخصص من Axios مع إعدادات الـ Headers
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // إلغاء الطلب تلقائياً بعد 10 ثوانٍ في حال عدم استجابة السيرفر
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'ngrok-skip-browser-warning': 'true', // لتجاوز صفحة تحذير ngrok
  },
});

/**
 * Authentication Service
 * Manages API interaction for user web login via Axios.
 */
export const authService = {
  /**
   * Web Login Request
   * @param {string} username Username
   * @param {string} password Password
   * @returns {Promise<{success: boolean, data?: object, role?: string, message?: string}>}
   */
  login: async (username, password) => {
    try {
      const response = await apiClient.post('/api/auth/web/login', {
        username: (username || '').trim(),
        password: password,
      });

      const data = response.data;

      // حفظ التوكين في المتصفح لاستخدامه في الطلبات اللاحقة
      if (data.token || data.access_token) {
        localStorage.setItem('authToken', data.token || data.access_token);
      }

      return {
        success: true,
        data: data,
        role: data.user?.role || data.role || 'PUBLISHER',
      };
    } catch (error) {
      console.error('Axios Login Error:', error);

      let customErrorMessage = 'An unexpected error occurred. Please try again.';

      if (error.response) {
        // 1. استجابة قادمة من السيرفر بـ status code يحمل خطأ (4xx أو 5xx)
        const serverData = error.response.data;
        const status = error.response.status;

        if (status === 401 || status === 400) {
          customErrorMessage =
            serverData?.message ||
            serverData?.error ||
            'Invalid username or password.';
        } else if (status === 403) {
          customErrorMessage = 'Access denied. You do not have permission to log in.';
        } else if (status === 404) {
          customErrorMessage = 'Login endpoint not found. Please check API URL.';
        } else if (status >= 500) {
          customErrorMessage = 'Server internal error. Please contact backend administrator.';
        } else {
          customErrorMessage = serverData?.message || serverData?.error || customErrorMessage;
        }

      } else if (error.request) {
        // 2. تم إرسال الطلب لكن لم يصل أي رد (مشكلة شبكة أو ngrok متوقف)
        if (error.code === 'ECONNABORTED') {
          customErrorMessage = 'Connection timed out. Server took too long to respond.';
        } else {
          customErrorMessage = 'Cannot connect to backend server. Please check your internet or ngrok tunnel status.';
        }

      } else {
        // 3. خطأ في إعداد الطلب نفسه
        customErrorMessage = error.message || customErrorMessage;
      }

      return {
        success: false,
        message: customErrorMessage,
      };
    }
  },
};