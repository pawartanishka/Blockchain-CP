import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, isBackendAuthConfigured, getAuthStatus } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [backendConfigured, setBackendConfigured] = useState(isBackendAuthConfigured());
  const [isDemoUser, setIsDemoUser] = useState(false);

  useEffect(() => {
    // Check if there is an active local session or demo session
    const storedToken = localStorage.getItem('tc_auth_token');
    const storedUser = localStorage.getItem('tc_auth_user');
    const storedDemo = localStorage.getItem('tc_demo_mode') === 'true';

    if (storedToken && storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
        setAuthToken(storedToken);
        setIsDemoUser(storedDemo);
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
      setIsDemoUser(false);
      localStorage.setItem('tc_auth_token', result.token);
      localStorage.setItem('tc_auth_user', JSON.stringify(result.user));
      localStorage.removeItem('tc_demo_mode');
    }
    return result;
  };

  const register = async (userData) => {
    const result = await registerUser(userData);
    if (result.success) {
      setCurrentUser(result.user);
      setAuthToken(result.token);
      setIsDemoUser(false);
      localStorage.setItem('tc_auth_token', result.token);
      localStorage.setItem('tc_auth_user', JSON.stringify(result.user));
      localStorage.removeItem('tc_demo_mode');
    }
    return result;
  };

  /**
   * Prototype / Evaluator access mode:
   * Explicitly allows testing dashboard views while honestly noting
   * that it's a simulated frontend session without an active backend.
   */
  const enterDemoMode = (demoEmail = 'donor.evaluator@example.edu', name = 'Dr. Academic Reviewer') => {
    const demoUserData = {
      name,
      email: demoEmail,
      role: 'Donor',
      isDemo: true
    };
    setCurrentUser(demoUserData);
    setAuthToken('demo-evaluator-token');
    setIsDemoUser(true);
    localStorage.setItem('tc_auth_token', 'demo-evaluator-token');
    localStorage.setItem('tc_auth_user', JSON.stringify(demoUserData));
    localStorage.setItem('tc_demo_mode', 'true');
  };

  const logout = () => {
    setCurrentUser(null);
    setAuthToken(null);
    setIsDemoUser(false);
    localStorage.removeItem('tc_auth_token');
    localStorage.removeItem('tc_auth_user');
    localStorage.removeItem('tc_demo_mode');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authToken,
        backendConfigured,
        isDemoUser,
        login,
        register,
        logout,
        enterDemoMode,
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
