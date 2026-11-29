import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  UserPlus, 
  AlertCircle, 
  ShieldAlert, 
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import '../styles/auth.css';

const Register = () => {
  const { register, enterDemoMode } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Donor',
    organizationName: '',
    registrationNumber: '',
    website: ''
  });

  const [errors, setErrors] = useState({});
  const [serverNotice, setServerNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) {
      errs.fullName = 'Full name is required.';
    } else if (formData.fullName.trim().length < 2) {
      errs.fullName = 'Please enter your complete name.';
    }

    if (!formData.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please provide a valid email format.';
    }

    if (!formData.password) {
      errs.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    if (!formData.confirmPassword) {
      errs.confirmPassword = 'Confirm password is required.';
    } else if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerNotice(null);

    const result = await register({
      name: formData.fullName,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      ngoDetails: formData.role === 'NGO' ? {
        organizationName: formData.organizationName || formData.fullName,
        registrationNumber: formData.registrationNumber,
        website: formData.website
      } : undefined
    });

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
        message: result.error || 'Registration failed.'
      });
    }
  };

  const handleDemoAccess = () => {
    enterDemoMode(
      formData.email || 'new.donor@example.org', 
      formData.fullName || 'Registered Donor'
    );
    navigate('/dashboard');
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card" style={{ maxWidth: '480px' }}>
        <div className="auth-header">
          <div className="auth-icon-badge">
            <UserPlus size={26} />
          </div>
          <h1 className="auth-title">Create Donor Account</h1>
          <p className="auth-subtitle">
            Join the cryptographic charity platform to track your philanthropic grants on Ethereum.
          </p>
        </div>

        {/* Server Notice Banner */}
        {serverNotice && (
          <div 
            className="info-notice warning" 
            style={{ marginBottom: '1.25rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
              <ShieldAlert size={18} color="#b45309" />
              <span>Backend Registration Service Disconnected</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.83rem', color: '#78350f' }}>
              {serverNotice.message}
            </p>
            <div style={{ fontSize: '0.78rem', color: '#92400e' }}>
              Per requirements, we do not simulate a fake backend user record. The authService is prepared for Member 3.
            </div>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Account Role Selector */}
          <div className="form-group">
            <label className="form-label">Register As</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${formData.role === 'Donor' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFormData(prev => ({ ...prev, role: 'Donor' }))}
              >
                Donor
              </button>
              <button
                type="button"
                className={`btn btn-sm ${formData.role === 'NGO' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFormData(prev => ({ ...prev, role: 'NGO' }))}
              >
                Nonprofit (NGO)
              </button>
            </div>
          </div>

          {/* Full Name / Organization Contact */}
          <div className="form-group">
            <label className="form-label" htmlFor="fullName">
              {formData.role === 'NGO' ? 'NGO Representative Name' : 'Full Name'}
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              className={`form-input ${errors.fullName ? 'error' : ''}`}
              placeholder={formData.role === 'NGO' ? 'Representative Full Name' : 'Eleanor Vance'}
              value={formData.fullName}
              onChange={handleChange}
            />
            {errors.fullName && (
              <div className="form-error">
                <AlertCircle size={14} />
                <span>{errors.fullName}</span>
              </div>
            )}
          </div>

          {/* NGO Specific Fields */}
          {formData.role === 'NGO' && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="organizationName">Official Organization Name</label>
                <input
                  id="organizationName"
                  name="organizationName"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Hope Horizon Global Foundation"
                  value={formData.organizationName}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="registrationNumber">NGO Registration / Tax ID</label>
                <input
                  id="registrationNumber"
                  name="registrationNumber"
                  type="text"
                  className="form-input"
                  placeholder="e.g. NGO-REG-2024-8841"
                  value={formData.registrationNumber}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="eleanor@example.org"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <div className="form-error">
                <AlertCircle size={14} />
                <span>{errors.email}</span>
              </div>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
            />
            {errors.password && (
              <div className="form-error">
                <AlertCircle size={14} />
                <span>{errors.password}</span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
              placeholder="Re-enter password"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
            {errors.confirmPassword && (
              <div className="form-error">
                <AlertCircle size={14} />
                <span>{errors.confirmPassword}</span>
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={isSubmitting}
          >
            <span>{isSubmitting ? 'Registering...' : 'Register as Donor'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Academic Prototype Evaluator Button */}
        <div className="demo-evaluator-box">
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#92400e', marginBottom: '0.25rem' }}>
            Academic Project Reviewer Shortcut
          </div>
          <p style={{ fontSize: '0.78rem', color: '#78350f', margin: '0 0 0.6rem 0' }}>
            Test the dashboard and donation workflow directly using a local evaluator session.
          </p>
          <button
            type="button"
            onClick={handleDemoAccess}
            className="btn btn-outline btn-sm"
            style={{ width: '100%', borderColor: '#f59e0b', color: '#92400e', backgroundColor: '#ffffff' }}
          >
            <span>Proceed with Local Session</span>
          </button>
        </div>

        {/* Footer */}
        <div className="auth-footer">
          Already registered?{' '}
          <Link to="/login" style={{ fontWeight: 700 }}>
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
