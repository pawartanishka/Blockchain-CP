import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WalletConnect from './WalletConnect';
import NetworkBadge from './NetworkBadge';
import { 
  ShieldCheck, 
  Menu, 
  X, 
  User, 
  LayoutDashboard, 
  LogOut,
  HeartHandshake
} from 'lucide-react';
import '../styles/navbar.css';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, logout, isDemoUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand / Logo */}
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <div className="brand-icon-box">
            <ShieldCheck size={24} />
          </div>
          <div className="brand-text">
            <span className="brand-title">Transparent Charity</span>
            <span className="brand-badge">On-Chain Disbursement</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav>
          <ul className="nav-menu">
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/campaigns" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Campaigns
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                About Us
              </NavLink>
            </li>
            <li>
              <NavLink to="/transparency" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Transparency
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Admin
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Action Controls & Wallet */}
        <div className="nav-actions">
          {/* Network Indicator (Sepolia) */}
          <div className="desktop-only" style={{ display: 'flex', alignItems: 'center' }}>
            <NetworkBadge />
          </div>

          {/* Web3 Wallet Connect */}
          <WalletConnect />

          {/* User Auth Buttons or Profile */}
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link 
                to="/dashboard" 
                className="btn btn-outline btn-sm"
                title={isDemoUser ? "Demo Evaluator Session" : currentUser.name}
              >
                <LayoutDashboard size={15} />
                <span>Dashboard</span>
              </Link>
              <button 
                onClick={handleLogout}
                className="btn btn-outline btn-sm"
                style={{ padding: '0.45rem', color: 'var(--navy-500)' }}
                title="Logout"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-outline btn-sm">
                <User size={15} />
                <span>Login</span>
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <span>Register</span>
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button 
            className="mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" className="nav-link" onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/campaigns" className="nav-link" onClick={closeMenu}>
            Campaigns
          </NavLink>
          <NavLink to="/about" className="nav-link" onClick={closeMenu}>
            About Us
          </NavLink>
          <NavLink to="/transparency" className="nav-link" onClick={closeMenu}>
            Transparency & Blockchain Audit
          </NavLink>
          {currentUser && (
            <NavLink to="/dashboard" className="nav-link" onClick={closeMenu}>
              Donor Dashboard
            </NavLink>
          )}

          <div className="mobile-actions">
            <div style={{ marginBottom: '0.5rem' }}>
              <NetworkBadge />
            </div>
            {!currentUser ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <Link to="/login" className="btn btn-outline" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary" onClick={closeMenu}>
                  Register
                </Link>
              </div>
            ) : (
              <button onClick={handleLogout} className="btn btn-outline" style={{ color: '#dc2626' }}>
                <LogOut size={15} />
                <span>Logout ({currentUser.name})</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
