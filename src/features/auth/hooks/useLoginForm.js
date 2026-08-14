import { useState, useCallback } from 'react';
import { authService } from '../services/auth.service';

/**
 * Custom hook for managing the login form
 * @param {Object} params
 * @param {Function} params.onSuccess Callback invoked upon successful login
 */
export function useLoginForm({ onSuccess } = {}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usernameErr, setUsernameErr] = useState(false);
  const [passwordErr, setPasswordErr] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  /**
   * Handle login form submission
   * @param {Event} e Submit event
   * @param {Function} [onBeforeSubmit] Optional callback for visual effects (e.g., ripple)
   */
  const handleSubmit = useCallback(async (e, onBeforeSubmit) => {
    e.preventDefault();
    if (onBeforeSubmit) onBeforeSubmit(e);
    setApiError('');
    
    let valid = true;

    // Check if username is provided
    if (!username || !username.trim()) {
      setUsernameErr(true);
      valid = false;
    } else {
      setUsernameErr(false);
    }

    // Check if password is provided
    if (!password) {
      setPasswordErr(true);
      valid = false;
    } else {
      setPasswordErr(false);
    }

    if (!valid) return;

    setIsLoading(true);
    try {
      const response = await authService.login(username, password);
      setIsLoading(false);

      if (response?.success) {
        const role = response.role || 'PUBLISHER';
        localStorage.setItem('userRole', role);

        // Redirect based on user role
        if (role === 'COMMITTEE') {
          window.location.hash = '#committees';
        } else {
          window.location.hash = '#dashboard';
        }

        onSuccess?.(response);
      } else {
        setApiError(response?.message || 'Invalid username or password.');
      }
    } catch (error) {
      setIsLoading(false);
      setApiError('An error occurred while connecting to the server. Please try again later.');
      console.error('Login error:', error);
    }
  }, [username, password, onSuccess]);

  return {
    username,
    setUsername,
    password,
    setPassword,
    usernameErr,
    passwordErr,
    isLoading,
    showPassword,
    setShowPassword,
    apiError,
    handleSubmit
  };
}