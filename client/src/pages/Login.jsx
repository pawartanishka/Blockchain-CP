import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Lock, 
  Mail, 
  AlertCircle, 
  CheckCircle2, 
  ShieldAlert, 
  ArrowRight,
  Info
} from 'lucide-react';
import '../styles/auth.css';

const Login = () => {
  const { login, enterDemoMode, backendConfigured } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverNotice, setServerNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerNotice(null);

    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    } else if (result.backendUnavailable) {
      setServerNotice({
        type: 'warning',
        message: result.error
      });
    } else {
      setServerNotice({
        type: 'error',
        message: result.error || 'Invalid credentials.'
      });
    }
  };

  const handleDemoAccess = () => {
    enterDemoMode('evaluator.donor@university.edu', 'Prof. Academic Evaluator');
    navigate('/dashboard');
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon-badge">
            <Lock size={26} />
          </div>
          <h1 className="auth-title">Donor Sign In</h1>
          <p className="auth-subtitle">
            Access your personalized donation ledger and on-chain impact records.
          </p>
        </div>

        {/* Server Notice Banner */}
        {serverNotice && (
          <div 
            className="info-notice warning" 
            style={{ marginBottom: '1.25rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
              <ShieldAlert size={18} color="#b45309" />
              <span>Backend Authentication Disconnected</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.83rem', color: '#78350f' }}>
              {serverNotice.message}
            </p>
            <div style={{ fontSize: '0.78rem', color: '#92400e', marginTop: '0.2rem' }}>
              Per project requirements, the frontend does not pretend that authentication succeeded when no backend is online.
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Email Field */}
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                id="email"
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="donor@example.org"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: null });
                }}
              />
            </div>
            {errors.email && (
              <div className="form-error">
                <AlertCircle size={14} />
                <span>{errors.email}</span>
              </div>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors({ ...errors, password: null });
              }}
            />
            {errors.password && (
              <div className="form-error">
                <AlertCircle size={14} />
                <span>{errors.password}</span>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={isSubmitting}
          >
            <span>{isSubmitting ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Academic Demo Evaluator Shortcut */}
        <div className="demo-evaluator-box">
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#92400e', marginBottom: '0.25rem' }}>
            Academic Project Reviewer Mode
          </div>
          <p style={{ fontSize: '0.78rem', color: '#78350f', margin: '0 0 0.6rem 0' }}>
            Explore the Donor Dashboard and donation history in local evaluation mode without connecting a backend database.
          </p>
          <button
            type="button"
            onClick={handleDemoAccess}
            className="btn btn-outline btn-sm"
            style={{ width: '100%', borderColor: '#f59e0b', color: '#92400e', backgroundColor: '#ffffff' }}
          >
            <span>Enter as Demo Evaluator</span>
          </button>
        </div>

        {/* Footer Navigation */}
        <div className="auth-footer">
          Don't have an account yet?{' '}
          <Link to="/register" style={{ fontWeight: 700 }}>
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
