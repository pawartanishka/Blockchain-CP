import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, isBackendAuthConfigured, getAuthStatus } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [backendConfigured, setBackendConfigured] = useState(isBackendAuthConfigured());

  useEffect(() => {
    // Check if there is an active local session
    const storedToken = localStorage.getItem('tc_auth_token');
    const storedUser = localStorage.getItem('tc_auth_user');

    if (storedToken && storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
        setAuthToken(storedToken);
      } catch (e) {
        localStorage.removeItem('tc_auth_token');
        localStorage.removeItem('tc_auth_user');
      }
    }
  }, []);

  const login = async (email, password) => {
    const result = await loginUser(email, password);
    if (result.success) {
      setCurrentUser(result.user);
      setAuthToken(result.token);
      localStorage.setItem('tc_auth_token', result.token);
      localStorage.setItem('tc_auth_user', JSON.stringify(result.user));
    }
    return result;
  };

  const register = async (userData) => {
    const result = await registerUser(userData);
    if (result.success) {
      setCurrentUser(result.user);
      setAuthToken(result.token);
      localStorage.setItem('tc_auth_token', result.token);
      localStorage.setItem('tc_auth_user', JSON.stringify(result.user));
    }
    return result;
  };

  const logout = () => {
    setCurrentUser(null);
    setAuthToken(null);
    localStorage.removeItem('tc_auth_token');
    localStorage.removeItem('tc_auth_user');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authToken,
        backendConfigured,
        login,
        register,
        logout,
        getAuthStatus
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
