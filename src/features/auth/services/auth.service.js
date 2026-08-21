import axios from 'axios';

const API_BASE_URL = 'https://unprotractive-hyperpyretic-zonia.ngrok-free.dev';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'ngrok-skip-browser-warning': 'true',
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
   */
  login: async (username, password) => {
    try {
      const response = await apiClient.post('/api/auth/web/login', {
        username: (username || '').trim(),
        password: password,
      });

      const data = response.data;

      const extractedToken = 
        data?.token || 
        data?.access_token || 
        data?.accessToken || 
        data?.jwt ||
        data?.data?.token || 
        data?.data?.access_token;

      if (extractedToken) {
        localStorage.setItem('authToken', extractedToken);
        console.log('✅ Token saved successfully:', extractedToken);
      } else {
        console.warn('⚠️ Login succeeded but NO token was found in response:', data);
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
        if (error.code === 'ECONNABORTED') {
          customErrorMessage = 'Connection timed out. Server took too long to respond.';
        } else {
          customErrorMessage = 'Cannot connect to backend server. Please check your internet or ngrok tunnel status.';
        }

      } else {
        customErrorMessage = error.message || customErrorMessage;
      }

      return {
        success: false,
        message: customErrorMessage,
      };
    }
  },
};