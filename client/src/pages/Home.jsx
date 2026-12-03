import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CampaignCard from '../components/CampaignCard';
import DonationModal from '../components/DonationModal';
import { getFeaturedCampaigns } from '../services/campaignService';
import { useWallet } from '../context/WalletContext';
import { getContractStatus } from '../services/contractService';
import { 
  ShieldCheck, 
  ArrowRight, 
  HeartHandshake, 
  Lock, 
  Cpu, 
  Activity, 
  Eye, 
  CheckCircle2, 
  Layers, 
  FileCheck2,
  TrendingUp,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import '../styles/home.css';

const API_BASE = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:5000';

const Home = () => {
  const [featuredCampaigns, setFeaturedCampaigns] = useState([]);
  const [partnerNgos, setPartnerNgos] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const { account, connect } = useWallet();
  const navigate = useNavigate();
  const contractStatus = getContractStatus();

  useEffect(() => {
    getFeaturedCampaigns().then(setFeaturedCampaigns);
    fetch(`${API_BASE}/api/auth/ngos`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setPartnerNgos(json.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleOpenDonate = (campaign) => {
    setSelectedCampaign(campaign);
    setModalOpen(true);
  };

  const handleHeroDonate = () => {
    if (featuredCampaigns.length > 0) {
      setSelectedCampaign(featuredCampaigns[0]);
      setModalOpen(true);
    } else {
      navigate('/campaigns');
    }
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            {/* Left Content */}
            <div>
              <div className="hero-badge-pill">
                <Sparkles size={16} color="var(--primary-700)" />
                <span>Next-Gen Decentralized Philanthropy</span>
              </div>

              <h1 className="hero-title">
                Every Wei Audited. <br />
                <span className="hero-title-accent">Every Grant Verifiable</span> On-Chain.
              </h1>

              <p className="hero-subtitle">
                A trustless charity and grant disbursement ecosystem powered by Ethereum smart contracts. 
                Donations are locked in milestone escrows and disbursed directly to verified NGOs only upon 
                cryptographically proven impact.
              </p>

              <div className="hero-cta-group">
                <button onClick={handleHeroDonate} className="btn btn-primary btn-lg">
                  <HeartHandshake size={20} />
                  <span>Donate Now</span>
                </button>
                <Link to="/campaigns" className="btn btn-outline btn-lg">
                  <span>Explore Campaigns</span>
                  <ArrowRight size={18} />
                </Link>
              </div>

              {/* Trust highlights */}
              <div className="hero-trust-list">
                <div className="hero-trust-item">
                  <CheckCircle2 size={18} color="var(--primary-600)" />
                  <span>Sepolia Testnet Active</span>
                </div>
                <div className="hero-trust-item">
                  <CheckCircle2 size={18} color="var(--primary-600)" />
                  <span>0% Intermediary Skim</span>
                </div>
                <div className="hero-trust-item">
                  <CheckCircle2 size={18} color="var(--primary-600)" />
                  <span>Immutable Public Audit</span>
                </div>
              </div>
            </div>

            {/* Right Visual Dashboard Teaser */}
            <div>
              <div className="hero-visual-card">
                <div className="hero-floating-badge">
                  <Activity size={14} />
                  <span>Live Sepolia Contract Engine</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--primary-500)' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900)' }}>
                      On-Chain Grant Lifecycle
                    </span>
                  </div>
                  <span className="badge badge-green" style={{ fontSize: '0.75rem' }}>Automated Escrow</span>
                </div>

                {/* Milestone Simulation Box */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ 
                    padding: '0.85rem', 
                    borderRadius: 'var(--radius-md)', 
                    backgroundColor: 'var(--navy-50)', 
                    border: '1px solid var(--border-light)' 
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                      <span style={{ color: 'var(--navy-800)' }}>Stage 1: Community Deposit</span>
                      <span style={{ color: 'var(--primary-700)' }}>Locked in Contract</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--navy-500)', marginTop: '0.2rem' }}>
                      Donors pool ETH directly into non-custodial smart escrow.
                    </div>
                  </div>

                  <div style={{ 
                    padding: '0.85rem', 
                    borderRadius: 'var(--radius-md)', 
                    backgroundColor: 'var(--primary-50)', 
                    border: '1px solid var(--primary-200)' 
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                      <span style={{ color: 'var(--primary-900)' }}>Stage 2: Milestone Verification</span>
                      <span style={{ color: 'var(--primary-700)', fontWeight: 700 }}>Oracle & Geo-Proof</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--primary-800)', marginTop: '0.2rem' }}>
                      NGO uploads cryptographic receipts & execution deliverables.
                    </div>
                  </div>

                  <div style={{ 
                    padding: '0.85rem', 
                    borderRadius: 'var(--radius-md)', 
                    backgroundColor: 'var(--navy-50)', 
                    border: '1px solid var(--border-light)' 
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                      <span style={{ color: 'var(--navy-800)' }}>Stage 3: Autonomous Disbursement</span>
                      <span style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>Instant ETH Release</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--navy-500)', marginTop: '0.2rem' }}>
                      Funds unlock strictly per completed objective. Zero human delay.
                    </div>
                  </div>
                </div>

                <div style={{ 
                  marginTop: '1.25rem', 
                  paddingTop: '1rem', 
                  borderTop: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.8rem',
                  color: 'var(--navy-600)'
                }}>
                  <span>Target Chain ID: <strong>11155111 (Sepolia)</strong></span>
                  <Link to="/transparency" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    Audit Ledger <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PLATFORM STATISTICS */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value">54.3 ETH</span>
              <span className="stat-label">Total Volume Disbursed</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">100%</span>
              <span className="stat-label">On-Chain Milestone Verifiability</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">18</span>
              <span className="stat-label">Vetted NGO Beneficiaries</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">0.0%</span>
              <span className="stat-label">Intermediary Commission Taken</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED CAMPAIGNS */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Urgent Verified Causes</span>
            <h2 className="section-title">Featured Charity Campaigns</h2>
            <p className="section-subtitle">
              Directly contribute to high-impact initiatives. Every campaign features smart milestone escrow 
              and immutable expenditure logging.
            </p>
          </div>

          <div className="campaign-grid">
            {featuredCampaigns.map((campaign) => (
              <CampaignCard 
                key={campaign.id} 
                campaign={campaign} 
                onDonateClick={handleOpenDonate} 
              />
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link to="/campaigns" className="btn btn-primary btn-lg">
              <span>View All 6 Active Campaigns</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="how-it-works-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Streamlined & Decentralized</span>
            <h2 className="section-title">How Blockchain Philanthropy Works</h2>
            <p className="section-subtitle">
              We replace opaque administrative black-boxes with transparent Ethereum smart contract logic.
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number-box">01</div>
              <h3 className="step-title">Select Cause</h3>
              <p className="step-desc">
                Browse verified NGO campaigns across education, clean water, healthcare, and emergency relief with published milestone targets.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-box">02</div>
              <h3 className="step-title">MetaMask Pledge</h3>
              <p className="step-desc">
                Connect your Web3 wallet and donate directly in Sepolia ETH. No credit card surcharges, banking delays, or centralized custody.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-box">03</div>
              <h3 className="step-title">Smart Escrow Lock</h3>
              <p className="step-desc">
                Donations are secured in an audited smart contract escrow. The NGO cannot withdraw funds prematurely without verification.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-box">04</div>
              <h3 className="step-title">Milestone Release</h3>
              <p className="step-desc">
                As field milestones are completed and validated on-chain, contract releases exact grant installments directly to the project.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY BLOCKCHAIN */}
      <section className="why-blockchain-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Cryptographic Assurance</span>
            <h2 className="section-title">Why Traditional Charities Need Web3</h2>
            <p className="section-subtitle">
              Traditional nonprofits lose over 30% to administrative waste, banking fees, and fraudulent diversion.
              Smart contracts solve this permanently.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-box">
              <div className="feature-icon-wrapper">
                <Lock size={26} />
              </div>
              <h3 className="feature-title">Zero Middlemen</h3>
              <p className="feature-text">
                Peer-to-smart-contract donations eliminate wire delays, international currency exchange spreads, and opaque executive salaries.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-wrapper">
                <FileCheck2 size={26} />
              </div>
              <h3 className="feature-title">Immutable Public Ledger</h3>
              <p className="feature-text">
                Every single donation and subsequent grant disbursement is permanently written to the Ethereum Sepolia blockchain, impossible to alter or erase.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-wrapper">
                <Layers size={26} />
              </div>
              <h3 className="feature-title">Milestone-Gated Escrow</h3>
              <p className="feature-text">
                Charities do not receive lump sums upfront. Funds are unlocked progressively only upon verifiable progress on ground deliverables.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-wrapper">
                <Eye size={26} />
              </div>
              <h3 className="feature-title">Real-Time Auditing</h3>
              <p className="feature-text">
                Donors do not wait for annual glossy PDF reports. You can track token flows on block explorers like Sepolia Etherscan in real time.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-wrapper">
                <Cpu size={26} />
              </div>
              <h3 className="feature-title">Automated Execution</h3>
              <p className="feature-text">
                Ethers.js v6 integration handles deterministic contract execution, reducing human friction and operational overhead.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-wrapper">
                <ShieldCheck size={26} />
              </div>
              <h3 className="feature-title">Non-Custodial Security</h3>
              <p className="feature-text">
                You retain complete sovereignty over your private keys. The frontend connects solely via MetaMask signature requests.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PARTNER NGOs DIRECTORY */}
      {partnerNgos.length > 0 && (
        <section style={{ padding: '4.5rem 0', backgroundColor: '#ffffff', borderTop: '1px solid var(--border-light)' }}>
          <div className="container">
            <div className="section-header">
              <span className="section-tag">Registered Organizations</span>
              <h2 className="section-title">Partner NGOs on the Platform</h2>
              <p className="section-subtitle">
                Registered non-governmental organizations executing milestone-escrowed programs across India.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
              {partnerNgos.map((ngo) => (
                <div
                  key={ngo._id || ngo.email}
                  className="card"
                  style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                >
                  <div style={{ position: 'relative', height: '150px', overflow: 'hidden', backgroundColor: 'var(--navy-100)' }}>
                    <img
                      src={ngo.ngoDetails?.image || 'https://images.unsplash.com/photo-1538300342682-cf57afb97285?auto=format&fit=crop&w=800&q=80'}
                      alt={ngo.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span
                      className={`badge ${ngo.ngoDetails?.isVerified !== false ? 'badge-green' : 'badge-warning'}`}
                      style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', fontSize: '0.72rem' }}
                    >
                      {ngo.ngoDetails?.isVerified !== false ? 'Verified NGO' : 'Pending Verification'}
                    </span>
                  </div>
                  <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', flex: 1 }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-700)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {ngo.ngoDetails?.sector || 'Social Impact'}
                    </span>
                    <h3 style={{ fontSize: '1.05rem', color: 'var(--navy-900)', margin: 0 }}>
                      {ngo.ngoDetails?.organizationName || ngo.name}
                    </h3>
                    <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)', fontFamily: 'var(--font-mono)' }}>
                      Reg: {ngo.ngoDetails?.registrationNumber || 'NGO-REG'}
                    </div>
                    {ngo.ngoDetails?.website && (
                      <a
                        href={ngo.ngoDetails.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ marginTop: 'auto', paddingTop: '0.5rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary-700)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                      >
                        <span>Visit Organization</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. TRANSPARENCY & ACCOUNTABILITY BANNER */}
      <section className="transparency-banner-section">
        <div className="container">
          <div className="transparency-card">
            <div>
              <span className="badge badge-green" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
                Public Audit Protocol
              </span>
              <h2 className="transparency-title">Open, Searchable & Fully Transparent</h2>
              <p className="transparency-text">
                Don’t take our word for it — audit the cryptographic proof yourself. 
                Every transaction generates an immutable hash on the Sepolia network. 
                See exactly which NGO received the grant, the timestamp, and the milestone validation.
              </p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link to="/transparency" className="btn btn-primary">
                  <span>Explore Transparency Ledger</span>
                  <ArrowRight size={16} />
                </Link>
                <a 
                  href="https://sepolia.etherscan.io" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn btn-outline"
                  style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.25)' }}
                >
                  <span>Open Sepolia Explorer</span>
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>

            {/* Live status badge card */}
            <div style={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.05)', 
              borderRadius: 'var(--radius-lg)', 
              padding: '1.75rem', 
              border: '1px solid rgba(255, 255, 255, 0.12)' 
            }}>
              <h4 style={{ color: '#ffffff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={18} color="#4ade80" />
                Frontend Smart Contract Status
              </h4>
              <div style={{ fontSize: '0.85rem', color: 'var(--navy-300)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Ethers.js Version:</span>
                  <strong style={{ color: '#ffffff' }}>v6.13.4</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Chain:</span>
                  <strong style={{ color: '#4ade80' }}>Sepolia (11155111)</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Contract Deployment:</span>
                  <strong style={{ color: contractStatus.isConfigured ? '#4ade80' : '#fbbf24' }}>
                    {contractStatus.isConfigured ? 'Configured' : 'Awaiting Member 2'}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Wallet Support:</span>
                  <strong style={{ color: '#ffffff' }}>MetaMask Non-Custodial</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-box">
            <h2 className="cta-title">Ready to Champion Verifiable Philanthropy?</h2>
            <p className="cta-subtitle">
              Join thousands of conscious donors who refuse to donate into opaque charity foundations. 
              Pledge your support on-chain with millimeter precision and milestone-verified release.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <button 
                onClick={handleHeroDonate} 
                className="btn btn-secondary btn-lg"
                style={{ backgroundColor: '#ffffff', color: 'var(--primary-900)' }}
              >
                <HeartHandshake size={20} color="var(--primary-800)" />
                <span>Make a Donation Now</span>
              </button>
              <Link 
                to="/register" 
                className="btn btn-outline btn-lg"
                style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)' }}
              >
                <span>Create Donor Account</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Donation Modal */}
      <DonationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        campaign={selectedCampaign}
        onDonationSuccess={() => {
          // Success handled in modal
        }}
      />
    </div>
  );
};

export default Home;
