import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ExternalLink, Activity, Lock, Heart, CheckCircle } from 'lucide-react';
import '../styles/footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          {/* Brand Column */}
          <div className="footer-brand">
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
              <div className="brand-icon-box" style={{ background: 'var(--primary-600)' }}>
                <ShieldCheck size={24} color="#ffffff" />
              </div>
              <div className="brand-text">
                <span className="brand-title">Transparent Charity</span>
                <span className="brand-badge" style={{ color: 'var(--primary-300)' }}>Blockchain Grant Network</span>
              </div>
            </Link>
            <p className="footer-description">
              Eliminating corruption and intermediary costs in philanthropy through Ethereum smart contracts, 
              milestone-locked grant disbursement, and 100% verifiable on-chain audit trails.
            </p>
            <div className="network-badge-footer">
              <Activity size={16} color="#4ade80" />
              <span>Target Network: <strong>Ethereum Sepolia Testnet</strong> (11155111)</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="footer-title">Platform</h4>
            <ul className="footer-links">
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/campaigns" className="footer-link">All Campaigns</Link></li>
              <li><Link to="/about" className="footer-link">About the Architecture</Link></li>
              <li><Link to="/transparency" className="footer-link">Transparency Ledger</Link></li>
              <li><Link to="/dashboard" className="footer-link">Donor Dashboard</Link></li>
            </ul>
          </div>

          {/* Causes */}
          <div>
            <h4 className="footer-title">Key Causes</h4>
            <ul className="footer-links">
              <li><Link to="/campaigns?cat=Clean%20Water" className="footer-link">Clean Water</Link></li>
              <li><Link to="/campaigns?cat=Education" className="footer-link">Education & STEM</Link></li>
              <li><Link to="/campaigns?cat=Healthcare" className="footer-link">Healthcare Support</Link></li>
              <li><Link to="/campaigns?cat=Disaster%20Relief" className="footer-link">Disaster Relief</Link></li>
              <li><Link to="/campaigns?cat=Hunger" className="footer-link">Zero Hunger</Link></li>
            </ul>
          </div>

          {/* Blockchain & Academic Scope */}
          <div>
            <h4 className="footer-title">Blockchain Trust</h4>
            <ul className="footer-links">
              <li>
                <a 
                  href="https://sepolia.etherscan.io" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="footer-link"
                >
                  <span>Sepolia Block Explorer</span>
                  <ExternalLink size={13} />
                </a>
              </li>
              <li>
                <a 
                  href="https://metamask.io" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="footer-link"
                >
                  <span>MetaMask Web3 Wallet</span>
                  <ExternalLink size={13} />
                </a>
              </li>
              <li style={{ color: 'var(--navy-300)', fontSize: '0.85rem', marginTop: '0.5rem', lineHeight: 1.5 }}>
                <Lock size={13} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} />
                Non-custodial: Private keys are never requested or stored.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Credits & Academic Project Label */}
        <div className="footer-bottom">
          <div>
            &copy; {new Date().getFullYear()} Transparent Charity Platform. Built for academic research.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="footer-badge">Member 1: Frontend & MetaMask</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--navy-400)' }}>Ethers.js v6 & React.js</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
