/**
 * Authentication Service
 * Manages communication with backend authentication endpoints.
 * 
 * In accordance with project instructions:
 * When no backend is connected, we do not pretend that a user has been authenticated
 * by a backend. We provide explicit status flags and endpoints ready for Member 3.
 */

const API_BASE_URL = import.meta.env.VITE_AUTH_API_URL || '';

export const isBackendAuthConfigured = () => {
  return Boolean(API_BASE_URL && API_BASE_URL.trim() !== '');
};

export const getAuthStatus = () => {
  const configured = isBackendAuthConfigured();
  return {
    isConfigured: configured,
    endpoint: API_BASE_URL || 'Not specified (Awaiting backend integration)',
    status: configured ? 'Backend URL set' : 'Backend Authentication Disconnected'
  };
};

/**
 * Perform login request
 * @param {string} email 
 * @param {string} password 
 */
export const loginUser = async (email, password) => {
  if (!isBackendAuthConfigured()) {
    return {
      success: false,
      backendUnavailable: true,
      error: 'Backend Authentication Server is not connected. API integration is ready in authService.js for when Member 3 provides the backend API endpoint.'
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    if (!response.ok) {
      return { success: false, error: data.message || 'Login failed.' };
    }

    return {
      success: true,
      user: data.user,
      token: data.token
    };
  } catch (err) {
    return {
      success: false,
      error: 'Network error connecting to backend auth server: ' + err.message
    };
  }
};

/**
 * Perform registration request
 * @param {Object} userData 
 */
export const registerUser = async (userData) => {
  if (!isBackendAuthConfigured()) {
    return {
      success: false,
      backendUnavailable: true,
      error: 'Backend Authentication Server is not connected. Registration API endpoint is ready in authService.js for backend integration.'
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });

    const data = await response.json();
    if (!response.ok) {
      return { success: false, error: data.message || 'Registration failed.' };
    }

    return {
      success: true,
      user: data.user,
      token: data.token
    };
  } catch (err) {
    return {
      success: false,
      error: 'Network error connecting to backend auth server: ' + err.message
    };
  }
};
