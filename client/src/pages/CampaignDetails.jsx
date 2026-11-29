import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ProgressBar from '../components/ProgressBar';
import DonationModal from '../components/DonationModal';
import { getCampaignById } from '../services/campaignService';
import { getExplorerTxUrl } from '../config/contractConfig';
import { 
  CheckCircle2, 
  HeartHandshake, 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  ExternalLink, 
  ShieldCheck, 
  Users, 
  Target,
  Sparkles,
  Clock,
  AlertTriangle
} from 'lucide-react';
import '../styles/campaignDetails.css';

const CampaignDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    getCampaignById(id).then((data) => {
      setCampaign(data);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid var(--primary-200)', borderTopColor: 'var(--primary-700)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '1rem', color: 'var(--navy-600)' }}>Loading campaign details from ledger...</p>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <AlertTriangle size={48} color="var(--warning-yellow)" style={{ margin: '0 auto 1rem' }} />
        <h2>Campaign Not Found</h2>
        <p style={{ color: 'var(--navy-600)', margin: '1rem 0 2rem' }}>
          The requested campaign ID (#{id}) does not exist or has been removed.
        </p>
        <Link to="/campaigns" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Back to All Campaigns</span>
        </Link>
      </div>
    );
  }

  const {
    title,
    category,
    ngoName,
    ngoVerified,
    ngoAddress,
    beneficiaryRegion,
    image,
    description,
    fullDescription,
    targetAmountEth,
    collectedAmountEth,
    donorCount,
    createdAt,
    deadline,
    milestones
  } = campaign;

  const percentage = Math.min(100, Math.round((collectedAmountEth / targetAmountEth) * 100));
  const remainingEth = Math.max(0, (targetAmountEth - collectedAmountEth)).toFixed(2);

  return (
    <div>
      {/* Top Header & Breadcrumb */}
      <section className="details-header-section">
        <div className="container">
          <div className="details-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/campaigns">Campaigns</Link>
            <span>/</span>
            <span style={{ color: 'var(--navy-800)', fontWeight: 600 }}>{category}</span>
          </div>

          <div className="details-hero-grid">
            {/* Left: Large Image & Category */}
            <div>
              <div className="details-image-box">
                <img src={image} alt={title} />
                <div style={{ position: 'absolute', top: '16px', left: '16px' }}>
                  <span className="badge badge-green" style={{ fontSize: '0.85rem', padding: '0.4rem 0.9rem' }}>
                    {category}
                  </span>
                </div>
              </div>

              {/* Title & NGO attribution under image */}
              <div style={{ marginTop: '1.5rem' }}>
                <h1 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.4rem)', color: 'var(--navy-900)', marginBottom: '0.75rem', lineHeight: 1.25 }}>
                  {title}
                </h1>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, color: 'var(--navy-800)' }}>
                    <span>By {ngoName}</span>
                    {ngoVerified && (
                      <span title="Smart contract verified NGO" style={{ color: 'var(--primary-600)', display: 'inline-flex' }}>
                        <CheckCircle2 size={16} />
                      </span>
                    )}
                  </div>
                  <span style={{ color: 'var(--navy-300)' }}>•</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--navy-600)' }}>
                    <MapPin size={15} />
                    <span>{beneficiaryRegion}</span>
                  </div>
                  <span style={{ color: 'var(--navy-300)' }}>•</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--navy-600)' }}>
                    <Users size={15} />
                    <span>{donorCount} Verified Donors</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Donation & Funding Card */}
            <div>
              <div className="details-donation-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                    {collectedAmountEth} <span style={{ fontSize: '1.25rem', color: 'var(--primary-700)' }}>ETH</span>
                  </span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--navy-500)' }}>
                    of {targetAmountEth} ETH goal
                  </span>
                </div>

                {/* Progress bar */}
                <ProgressBar value={collectedAmountEth} max={targetAmountEth} height="10px" />

                {/* Funding Stats Grid */}
                <div className="details-stats-grid">
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginBottom: '0.2rem' }}>Remaining Target</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                      {remainingEth} <span style={{ fontSize: '0.8rem' }}>ETH</span>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginBottom: '0.2rem' }}>Percent Funded</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary-700)' }}>
                      {percentage}%
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginBottom: '0.2rem' }}>Beneficiary Address</div>
                    <div style={{ fontSize: '0.85rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--navy-700)' }}>
                      {ngoAddress}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginBottom: '0.2rem' }}>Campaign Deadline</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-700)' }}>
                      {deadline}
                    </div>
                  </div>
                </div>

                {/* Big Action Button */}
                <button
                  onClick={() => setModalOpen(true)}
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', marginBottom: '1rem', boxShadow: '0 4px 14px rgba(21, 128, 61, 0.35)' }}
                >
                  <HeartHandshake size={20} />
                  <span>Donate to this Campaign</span>
                </button>

                {/* Escrow Guarantee Callout */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: '0.6rem', 
                  fontSize: '0.8rem', 
                  color: 'var(--navy-600)',
                  backgroundColor: 'var(--navy-50)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <ShieldCheck size={18} color="var(--primary-700)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    <strong>Milestone Guarantee:</strong> Donations are locked in the Sepolia smart escrow. 
                    The NGO cannot withdraw funds without verified milestone proof.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content & Milestones Section */}
      <section className="details-content-section">
        <div className="container">
          <div className="details-content-grid">
            {/* Left: Detailed Description & Milestone Proofs */}
            <div>
              <div className="details-main-article">
                <h2 style={{ fontSize: '1.45rem', marginBottom: '1rem', color: 'var(--navy-900)' }}>
                  About the Cause
                </h2>
                <p style={{ fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--navy-700)', marginBottom: '1.5rem' }}>
                  {fullDescription}
                </p>

                <h3 style={{ fontSize: '1.25rem', marginTop: '2.5rem', marginBottom: '0.5rem', color: 'var(--navy-900)' }}>
                  On-Chain Milestone Disbursements
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--navy-600)' }}>
                  Grants are split into staged deliverables. Funds for each stage are only released when geo-tagged proof and vendor receipts are submitted to the smart contract.
                </p>

                {/* Milestones Table */}
                <div className="milestones-table-wrapper">
                  <table className="milestones-table">
                    <thead>
                      <tr>
                        <th>Milestone</th>
                        <th>Grant Allocation</th>
                        <th>Status</th>
                        <th>On-Chain Proof</th>
                      </tr>
                    </thead>
                    <tbody>
                      {milestones && milestones.map((m) => (
                        <tr key={m.id}>
                          <td style={{ fontWeight: 600 }}>{m.name}</td>
                          <td>
                            <span style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{m.amountEth} ETH</span>
                          </td>
                          <td>
                            <span 
                              className={`badge ${
                                m.status === 'Completed' 
                                  ? 'badge-green' 
                                  : m.status === 'In Progress' 
                                  ? 'badge-blue' 
                                  : 'badge-slate'
                              }`}
                            >
                              {m.status}
                            </span>
                          </td>
                          <td>
                            {m.proofTx ? (
                              <a 
                                href={getExplorerTxUrl(m.proofTx)} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}
                              >
                                <span>{m.proofTx}</span>
                                <ExternalLink size={12} />
                              </a>
                            ) : (
                              <span style={{ fontSize: '0.8rem', color: 'var(--navy-400)' }}>
                                Pending Release
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right: NGO Verification & Details */}
            <div>
              <div style={{ backgroundColor: '#ffffff', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)', padding: '2rem', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', marginBottom: '1rem' }}>
                  NGO Governance & Verification
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Organization</span>
                    <strong style={{ color: 'var(--navy-800)' }}>{ngoName}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Smart Contract Status</span>
                    <span className="badge badge-green">Verified Beneficiary</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Beneficiary Wallet</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{ngoAddress}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Network</span>
                    <span style={{ fontWeight: 600 }}>Ethereum Sepolia</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Listing Date</span>
                    <span style={{ fontWeight: 600 }}>{createdAt}</span>
                  </div>
                </div>

                <div style={{ marginTop: '1.75rem' }}>
                  <Link to="/transparency" className="btn btn-outline btn-sm" style={{ width: '100%' }}>
                    <span>Audit NGO on Ledger</span>
                    <ExternalLink size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Donation Modal */}
      <DonationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        campaign={campaign}
        onDonationSuccess={() => {
          // Re-fetch campaign data or refresh state
        }}
      />
    </div>
  );
};

export default CampaignDetails;
