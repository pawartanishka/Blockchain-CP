import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Layers, 
  Lock, 
  Cpu, 
  Activity, 
  CheckCircle2, 
  Code2, 
  Wallet,
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import { getContractStatus } from '../services/contractService';

const About = () => {
  const contractStatus = getContractStatus();

  return (
    <div style={{ backgroundColor: '#ffffff' }}>
      {/* Hero Header */}
      <section style={{ padding: '4.5rem 0 3.5rem', background: 'linear-gradient(180deg, var(--primary-50) 0%, #ffffff 100%)', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '840px', textAlign: 'center' }}>
          <span className="section-tag">Academic Blockchain Research</span>
          <h1 style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3rem)', color: 'var(--navy-900)', marginBottom: '1rem' }}>
            Transparent Charity & Grant Disbursement Architecture
          </h1>
          <p style={{ fontSize: '1.15rem', color: 'var(--navy-600)', lineHeight: 1.65 }}>
            A production-ready decentralized system built to eliminate philanthropic mismanagement, 
            opaque administration overhead, and fraud through Ethereum smart contracts.
          </p>
        </div>
      </section>

      {/* Project Scope & Member Breakdown */}
      <section style={{ padding: '4.5rem 0', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Academic Responsibilities</span>
            <h2 className="section-title">System Module Distribution</h2>
            <p className="section-subtitle">
              Clear modular boundaries ensure maximum decoupling and cryptographic integrity.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
            {/* Member 1 (This Work) */}
            <div className="card" style={{ padding: '2rem', border: '2px solid var(--primary-500)', boxShadow: 'var(--shadow-lg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge badge-green" style={{ fontSize: '0.8rem' }}>Active Module</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-700)' }}>100% Completed</span>
              </div>
              <h3 style={{ fontSize: '1.35rem', color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                Member 1 — Frontend & MetaMask
              </h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--navy-600)', marginBottom: '1.25rem', lineHeight: 1.55 }}>
                Lead frontend architecture, UI/UX design, responsive layouts, client routing, Ethers.js v6 wallet integration, Sepolia chain switching, and donation interfaces.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--navy-700)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>React.js + Vite + Vanilla CSS</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>MetaMask Non-Custodial Provider</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>Ethers.js v6 Contract Interface</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>Sepolia Testnet Automatic Switcher</span>
                </li>
              </ul>
            </div>

            {/* Member 2 */}
            <div className="card" style={{ padding: '2rem', border: '2px solid var(--primary-500)', boxShadow: 'var(--shadow-lg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge badge-green" style={{ fontSize: '0.8rem' }}>Deployed & Verified</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-700)' }}>100% Completed</span>
              </div>
              <h3 style={{ fontSize: '1.35rem', color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                Member 2 — Smart Contracts
              </h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--navy-600)', marginBottom: '1.25rem', lineHeight: 1.55 }}>
                Solidity 0.8.20 smart contract (<code>CharityDonation.sol</code>) deployed on Sepolia Testnet for escrow holding, campaign registration, milestone approvals, and re-entrancy-safe grant disbursement.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--navy-700)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>Solidity 0.8.20 + Sepolia Testnet</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>Admin-Only Grant Approval & Re-entrancy Guard</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>Contract: <code style={{ fontSize: '0.78rem' }}>0x9A17...9AA2a</code></span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>Verified on Sourcify & Sepolia Etherscan</span>
                </li>
              </ul>
            </div>

            {/* Member 3 */}
            <div className="card" style={{ padding: '2rem', border: '2px solid var(--primary-500)', boxShadow: 'var(--shadow-lg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge badge-green" style={{ fontSize: '0.8rem' }}>Active Backend</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-700)' }}>100% Completed</span>
              </div>
              <h3 style={{ fontSize: '1.35rem', color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                Member 3 — Backend & Database
              </h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--navy-600)', marginBottom: '1.25rem', lineHeight: 1.55 }}>
                Node.js + Express REST API with MongoDB persistence, bcryptjs password hashing, JWT role-based authentication (Donor, NGO, Admin), off-chain beneficiary privacy, and live Transparency metrics.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--navy-700)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>Node.js + Express + MongoDB (Mongoose)</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>JWT Auth & Bcrypt Password Hashing</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>Off-Chain Private Beneficiary Records</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>Admin & Public Transparency APIs</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Security Principles */}
      <section style={{ padding: '4.5rem 0', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div className="section-header">
            <span className="section-tag">Security & Cryptography</span>
            <h2 className="section-title">Non-Custodial Architecture Principles</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card" style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <Lock size={24} color="var(--primary-700)" style={{ flexShrink: 0, marginTop: '3px' }} />
              <div>
                <h4 style={{ fontSize: '1.1rem', color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                  Zero Private Key or Seed Phrase Exposure
                </h4>
                <p style={{ fontSize: '0.92rem', color: 'var(--navy-600)', margin: 0 }}>
                  This application never prompts for, reads, or stores your private keys or recovery passphrases. 
                  All transaction authorization is delegated securely through MetaMask’s native signing window.
                </p>
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <Activity size={24} color="var(--primary-700)" style={{ flexShrink: 0, marginTop: '3px' }} />
              <div>
                <h4 style={{ fontSize: '1.1rem', color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                  Autonomous Sepolia Network Enforcement
                </h4>
                <p style={{ fontSize: '0.92rem', color: 'var(--navy-600)', margin: 0 }}>
                  To prevent accidental loss of funds on Ethereum Mainnet during development, the frontend detects 
                  chain ID 11155111 and prompts the user to switch if another network is selected.
                </p>
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <ShieldCheck size={24} color="var(--primary-700)" style={{ flexShrink: 0, marginTop: '3px' }} />
              <div>
                <h4 style={{ fontSize: '1.1rem', color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                  Milestone-Bound Escrow
                </h4>
                <p style={{ fontSize: '0.92rem', color: 'var(--navy-600)', margin: 0 }}>
                  NGOs do not receive lump-sum donations. Smart contracts hold funds in escrow until verified milestone 
                  proofs (geo-tagged photos, invoices, and auditor approvals) are submitted on-chain.
                </p>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to="/campaigns" className="btn btn-primary btn-lg">
              <span>Explore Verified Campaigns</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
