import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ProgressBar from '../components/ProgressBar';
import DonationModal from '../components/DonationModal';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { getDonationHistory, getAllCampaigns } from '../services/campaignService';
import { getContractStatus } from '../services/contractService';
import { formatAddress } from '../services/walletService';
import { getExplorerTxUrl, getExplorerAddressUrl, SEPOLIA_CHAIN_ID } from '../config/contractConfig';
import { 
  HeartHandshake, 
  Wallet, 
  ExternalLink, 
  Calendar, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Layers, 
  RefreshCw, 
  Sparkles, 
  AlertTriangle,
  Copy,
  Check,
  Eye,
  Info
} from 'lucide-react';
import '../styles/dashboard.css';

const DonorDashboard = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);

  const { currentUser, isDemoUser } = useAuth();
  const { account, balance, isSepolia, refreshBalance, switchNetwork } = useWallet();

  const [donations, setDonations] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignForDonation, setSelectedCampaignForDonation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedHash, setCopiedHash] = useState(null);

  const contractStatus = getContractStatus();

  // Load donation history & campaigns
  useEffect(() => {
    const list = getDonationHistory(account);
    setDonations(list);
    getAllCampaigns().then(setCampaigns);
  }, [account]);

  // Derived statistics
  const stats = useMemo(() => {
    const totalEth = donations.reduce((acc, curr) => acc + parseFloat(curr.amountEth || 0), 0);
    const uniqueCampaigns = new Set(donations.map(d => d.campaignId)).size;
    return {
      totalDonatedEth: totalEth.toFixed(2),
      donationCount: donations.length,
      supportedCampaignsCount: uniqueCampaigns,
      averageDonation: donations.length > 0 ? (totalEth / donations.length).toFixed(3) : '0.000'
    };
  }, [donations]);

  // List of unique supported campaigns
  const supportedCampaignList = useMemo(() => {
    const supportedIds = new Set(donations.map(d => d.campaignId));
    return campaigns.filter(c => supportedIds.has(c.id));
  }, [donations, campaigns]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleQuickDonate = (campaign) => {
    setSelectedCampaignForDonation(campaign);
    setModalOpen(true);
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Main Content View */}
      <main className="dashboard-main">
        {/* Academic Demo Notice if in demo mode */}
        {isDemoUser && (
          <div className="info-notice warning" style={{ marginBottom: '1.5rem' }}>
            <Info size={18} color="#b45309" style={{ flexShrink: 0 }} />
            <div>
              <strong>Academic Reviewer Mode:</strong> You are viewing the donor dashboard in local evaluation mode. 
              Transactions below represent mock & recorded local pledges on Sepolia. Connect MetaMask to interact directly with the blockchain.
            </div>
          </div>
        )}

        {/* Dashboard Header Bar */}
        <div className="dashboard-header">
          <div className="dashboard-title-area">
            <h1>
              {activeTab === 'overview' && 'Donor Overview'}
              {activeTab === 'donations' && 'My Donations'}
              {activeTab === 'history' && 'Transaction History'}
              {activeTab === 'campaigns' && 'Supported Campaigns'}
              {activeTab === 'wallet' && 'Wallet Information'}
            </h1>
            <p>
              Welcome back, {currentUser?.name || 'Verified Donor'}. Track your on-chain philanthropic impact.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Link to="/campaigns" className="btn btn-primary btn-sm">
              <Sparkles size={15} />
              <span>Explore New Campaigns</span>
            </Link>
          </div>
        </div>

        {/* Top 4 Stat Cards */}
        <div className="dashboard-stats-grid">
          <div className="dashboard-stat-card">
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                Total Donated
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy-900)', lineHeight: 1.1 }}>
                {stats.totalDonatedEth} <span style={{ fontSize: '1rem', color: 'var(--primary-700)' }}>ETH</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--primary-700)', marginTop: '0.35rem', fontWeight: 600 }}>
                100% Milestone Tracked
              </div>
            </div>
            <div className="stat-icon-wrapper green">
              <TrendingUp size={22} />
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                Total Donations
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy-900)', lineHeight: 1.1 }}>
                {stats.donationCount}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--navy-500)', marginTop: '0.35rem' }}>
                Confirmed Pledges
              </div>
            </div>
            <div className="stat-icon-wrapper blue">
              <HeartHandshake size={22} />
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                Campaigns Backed
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy-900)', lineHeight: 1.1 }}>
                {stats.supportedCampaignsCount}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--navy-500)', marginTop: '0.35rem' }}>
                Active Programs
              </div>
            </div>
            <div className="stat-icon-wrapper purple">
              <Layers size={22} />
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                MetaMask Balance
              </div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy-900)', lineHeight: 1.1 }}>
                {account ? balance : '0.00'} <span style={{ fontSize: '1rem', color: 'var(--navy-600)' }}>ETH</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: isSepolia ? 'var(--primary-700)' : '#dc2626', marginTop: '0.35rem', fontWeight: 600 }}>
                {account ? (isSepolia ? 'Sepolia Testnet' : 'Wrong Network') : 'Wallet Not Connected'}
              </div>
            </div>
            <div className="stat-icon-wrapper yellow">
              <Wallet size={22} />
            </div>
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div>
            {/* Recent Transactions Table Preview */}
            <div className="table-card">
              <div className="table-card-header">
                <div>
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--navy-900)' }}>Recent Transactions</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--navy-500)' }}>
                    Verified smart contract pledges on Ethereum Sepolia
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('history')}
                  className="btn btn-outline btn-sm"
                >
                  View All History
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Campaign</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Tx Hash</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donations.slice(0, 4).map((tx) => (
                      <tr key={tx.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--navy-900)', maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {tx.campaignTitle}
                          </div>
                        </td>
                        <td>
                          <span style={{ fontWeight: 700, color: 'var(--primary-800)' }}>
                            {tx.amountEth} ETH
                          </span>
                        </td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--navy-500)' }}>
                          {new Date(tx.date).toLocaleDateString()}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--navy-600)' }}>
                              {formatAddress(tx.txHash)}
                            </span>
                            <button
                              onClick={() => handleCopy(tx.txHash)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy-400)' }}
                              title="Copy transaction hash"
                            >
                              {copiedHash === tx.txHash ? <Check size={13} color="var(--primary-600)" /> : <Copy size={13} />}
                            </button>
                            <a
                              href={getExplorerTxUrl(tx.txHash)}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: 'var(--primary-700)', display: 'inline-flex' }}
                              title="Inspect on Sepolia Etherscan"
                            >
                              <ExternalLink size={13} />
                            </a>
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-green">
                            <CheckCircle2 size={12} />
                            <span>{tx.status}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Supported Campaigns Quick Cards */}
            <div style={{ marginTop: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)' }}>Campaigns You've Empowered</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)' }}>
                    Track real-time milestone execution for programs you've backed.
                  </p>
                </div>
                <button onClick={() => setActiveTab('campaigns')} className="btn btn-outline btn-sm">
                  View All Backed
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {supportedCampaignList.slice(0, 2).map((camp) => (
                  <div key={camp.id} className="card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span className="badge badge-green">{camp.category}</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--navy-600)' }}>{camp.ngoName}</span>
                    </div>
                    <h4 style={{ fontSize: '1.05rem', color: 'var(--navy-900)', margin: '0.5rem 0 1rem' }}>
                      {camp.title}
                    </h4>
                    <ProgressBar value={camp.collectedAmountEth} max={camp.targetAmountEth} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
                      <Link to={`/campaigns/${camp.id}`} className="btn btn-outline btn-sm">
                        <Eye size={14} />
                        <span>Milestones</span>
                      </Link>
                      <button onClick={() => handleQuickDonate(camp)} className="btn btn-primary btn-sm">
                        <HeartHandshake size={14} />
                        <span>Donate More</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MY DONATIONS */}
        {activeTab === 'donations' && (
          <div>
            <div className="table-card">
              <div className="table-card-header">
                <div>
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--navy-900)' }}>All Contributions</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--navy-500)' }}>
                    Complete list of your philanthropic grants committed to the smart escrow
                  </span>
                </div>
                <span className="badge badge-slate">{donations.length} Contributions</span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Cause / Campaign</th>
                      <th>Grant Amount</th>
                      <th>Timestamp</th>
                      <th>Funding Method</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donations.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{d.campaignTitle}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)' }}>ID #{d.campaignId} • Sepolia Escrow</div>
                        </td>
                        <td>
                          <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                            {d.amountEth} <span style={{ fontSize: '0.85rem', color: 'var(--primary-700)' }}>ETH</span>
                          </div>
                        </td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--navy-600)' }}>
                          {new Date(d.date).toLocaleString()}
                        </td>
                        <td>
                          <span className="badge badge-green">MetaMask Web3</span>
                        </td>
                        <td>
                          <Link to={`/campaigns/${d.campaignId}`} className="btn btn-outline btn-sm">
                            <Eye size={13} />
                            <span>View Impact</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TRANSACTION HISTORY (Requirement 10) */}
        {activeTab === 'history' && (
          <div>
            <div className="table-card">
              <div className="table-card-header">
                <div>
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--navy-900)' }}>On-Chain Transaction Log</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', margin: 0 }}>
                    Every transaction includes cryptographic proof linkable to Sepolia Etherscan.
                  </p>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Campaign Name</th>
                      <th>Donation Amount</th>
                      <th>Date</th>
                      <th>Transaction Hash</th>
                      <th>Donor Wallet</th>
                      <th>Status</th>
                      <th>Explorer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donations.map((tx) => (
                      <tr key={tx.id}>
                        <td style={{ fontWeight: 600, color: 'var(--navy-900)', maxWidth: '240px' }}>
                          {tx.campaignTitle}
                        </td>
                        <td>
                          <span style={{ fontWeight: 800, color: 'var(--navy-900)' }}>
                            {tx.amountEth} ETH
                          </span>
                        </td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--navy-600)' }}>
                          {new Date(tx.date).toLocaleDateString()}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                              {formatAddress(tx.txHash)}
                            </span>
                            <button
                              onClick={() => handleCopy(tx.txHash)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy-400)' }}
                              title="Copy full transaction hash"
                            >
                              {copiedHash === tx.txHash ? <Check size={12} color="var(--primary-600)" /> : <Copy size={12} />}
                            </button>
                          </div>
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--navy-600)' }}>
                          {formatAddress(tx.walletAddress)}
                        </td>
                        <td>
                          <span className="badge badge-green">
                            <CheckCircle2 size={12} />
                            <span>{tx.status}</span>
                          </span>
                        </td>
                        <td>
                          <a
                            href={getExplorerTxUrl(tx.txHash)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline-green btn-sm"
                            style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem' }}
                          >
                            <span>Etherscan</span>
                            <ExternalLink size={11} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SUPPORTED CAMPAIGNS */}
        {activeTab === 'campaigns' && (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--navy-900)' }}>All Supported Initiatives</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--navy-500)' }}>
                Active progress and milestone releases for all programs you've backed.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
              {supportedCampaignList.map((campaign) => (
                <div key={campaign.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <img 
                    src={campaign.image} 
                    alt={campaign.title} 
                    style={{ height: '180px', width: '100%', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span className="badge badge-green">{campaign.category}</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--navy-600)' }}>{campaign.ngoName}</span>
                    </div>

                    <h4 style={{ fontSize: '1.1rem', color: 'var(--navy-900)', margin: '0.5rem 0' }}>
                      {campaign.title}
                    </h4>

                    <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', marginBottom: '1.25rem' }}>
                      {campaign.description}
                    </p>

                    <div style={{ marginTop: 'auto' }}>
                      <ProgressBar value={campaign.collectedAmountEth} max={campaign.targetAmountEth} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
                        <Link to={`/campaigns/${campaign.id}`} className="btn btn-outline btn-sm">
                          <Eye size={14} />
                          <span>View Details</span>
                        </Link>
                        <button onClick={() => handleQuickDonate(campaign)} className="btn btn-primary btn-sm">
                          <HeartHandshake size={14} />
                          <span>Donate More</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: WALLET INFORMATION */}
        {activeTab === 'wallet' && (
          <div style={{ maxWidth: '800px' }}>
            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-light)' }}>
                <div className="brand-icon-box" style={{ background: 'var(--primary-700)' }}>
                  <Wallet size={24} color="#ffffff" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--navy-900)' }}>MetaMask Wallet Configuration</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--navy-500)' }}>
                    Non-custodial cryptographic key details and Sepolia network connectivity
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Account Address */}
                <div style={{ padding: '1rem', backgroundColor: 'var(--navy-50)', borderRadius: 'var(--radius-md)', border: '1px solid var(--navy-200)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.3rem' }}>
                    Connected Account Address
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--navy-900)', wordBreak: 'break-all' }}>
                      {account || 'No wallet currently connected. Click Connect in navbar.'}
                    </span>
                    {account && (
                      <button
                        onClick={() => handleCopy(account)}
                        className="btn btn-outline btn-sm"
                        style={{ padding: '0.3rem 0.6rem' }}
                      >
                        {copiedHash === account ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copiedHash === account ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Network & Balance Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                  <div style={{ padding: '1rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Network Status
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.3rem' }}>
                      <span 
                        style={{ 
                          width: '10px', 
                          height: '10px', 
                          borderRadius: '50%', 
                          backgroundColor: isSepolia ? 'var(--primary-600)' : '#dc2626' 
                        }} 
                      />
                      <strong style={{ fontSize: '1rem', color: 'var(--navy-900)' }}>
                        {isSepolia ? 'Ethereum Sepolia Testnet' : 'Unsupported Network'}
                      </strong>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)', marginTop: '0.25rem' }}>
                      Required Chain ID: {SEPOLIA_CHAIN_ID} (0xaa36a7)
                    </div>
                    {!isSepolia && account && (
                      <button
                        onClick={switchNetwork}
                        className="btn btn-sm"
                        style={{ marginTop: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }}
                      >
                        Switch to Sepolia Network
                      </button>
                    )}
                  </div>

                  <div style={{ padding: '1rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Available Balance
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.3rem' }}>
                      <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                        {balance} <span style={{ fontSize: '0.95rem', color: 'var(--primary-700)' }}>ETH</span>
                      </span>
                      {account && (
                        <button
                          onClick={() => refreshBalance(account)}
                          className="btn btn-outline btn-sm"
                          title="Refresh balance"
                        >
                          <RefreshCw size={13} />
                          <span>Refresh</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Smart Contract Configuration Status */}
                <div style={{ padding: '1.25rem', backgroundColor: 'var(--primary-50)', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-200)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <ShieldCheck size={20} color="var(--primary-700)" />
                    <strong style={{ color: 'var(--primary-900)' }}>Smart Contract Integration Status</strong>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--primary-800)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div>
                      • Configuration Status:{' '}
                      <strong>{contractStatus.isConfigured ? 'Deployed & Bound' : 'Awaiting Member 2 Deployment'}</strong>
                    </div>
                    <div>• Network: <strong>Ethereum Sepolia (Chain ID 11155111)</strong></div>
                    <div>• Contract Config File: <code>client/src/config/contractConfig.js</code></div>
                  </div>
                </div>

                {/* Explorer Links */}
                {account && (
                  <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
                    <a
                      href={getExplorerAddressUrl(account)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-green btn-sm"
                    >
                      <span>View Account on Sepolia Etherscan</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Donation Modal */}
      <DonationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        campaign={selectedCampaignForDonation}
        onDonationSuccess={() => {
          setDonations(getDonationHistory(account));
        }}
      />
    </div>
  );
};

export default DonorDashboard;
