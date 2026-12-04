import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getContractStatus } from '../services/contractService';
import { 
  ShieldCheck, 
  ExternalLink, 
  CheckCircle2, 
  Activity, 
  ArrowRight,
  RefreshCw,
  Coins,
  ArrowUpRight,
  Lock,
  Cpu,
  BarChart3,
  History
} from 'lucide-react';
import { EXPLORER_URL, SEPOLIA_CHAIN_ID, CHARITY_CONTRACT_ADDRESS } from '../config/contractConfig';

const API_BASE = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:5000';

const Transparency = () => {
  const contractStatus = getContractStatus();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('disbursements'); // 'disbursements' | 'donations' | 'campaigns'

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/transparency/overview`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      }
    } catch (err) {
      console.warn('Could not fetch transparency data, fallback to default:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const totalDonations = data?.totalDonationsEth || '0.0000';
  const totalDisbursed = data?.totalDisbursedEth || '0.0000';
  // Strict formula: Remaining Funds = Total Donations - Total Disbursed
  const remainingFunds = data?.remainingFundsEth || (parseFloat(totalDonations) - parseFloat(totalDisbursed)).toFixed(4);
  const disbursements = data?.disbursementsLedger || [];
  const donations = data?.donationsLedger || [];
  const campaignBreakdown = data?.campaignWiseBreakdown || [];

  return (
    <div style={{ backgroundColor: 'var(--bg-subtle)', minHeight: 'calc(100vh - 72px - 280px)', paddingBottom: '5rem' }}>
      {/* Header Banner */}
      <section style={{ padding: '4.5rem 0 3rem', backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '900px', textAlign: 'center' }}>
          <span className="section-tag">Zero Deception Protocol</span>
          <h1 style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3rem)', color: 'var(--navy-900)', marginBottom: '1rem' }}>
            Public Transparency & Grant Ledger
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--navy-600)', lineHeight: 1.6 }}>
            Every donation, escrow lock, milestone verification, and grant release is permanently logged 
            on the Ethereum Sepolia blockchain. Real-time balance calculations ensure 100% audit integrity.
          </p>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', padding: '0.4rem 1rem', background: '#ecfdf5', borderRadius: '50px', border: '1px solid #a7f3d0' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#065f46' }}>
              Formula Enforced: Remaining Funds = Total Donations ({totalDonations} ETH) − Total Disbursed ({totalDisbursed} ETH)
            </span>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2.5rem', maxWidth: '1100px' }}>
        {/* Top 3 High-Level Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
          <div className="card" style={{ padding: '1.75rem', borderLeft: '4px solid var(--primary-600)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-500)', textTransform: 'uppercase' }}>
                Total Verified Donations
              </span>
              <Coins size={20} color="var(--primary-600)" />
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--navy-900)', fontFamily: 'var(--font-mono)' }}>
              {totalDonations} <span style={{ fontSize: '1.1rem', color: 'var(--primary-700)', fontWeight: 600 }}>ETH</span>
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--navy-500)', marginTop: '0.4rem', display: 'block' }}>
              Cumulative funds received into Sepolia escrow
            </span>
          </div>

          <div className="card" style={{ padding: '1.75rem', borderLeft: '4px solid #3b82f6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-500)', textTransform: 'uppercase' }}>
                Total Disbursed Grants
              </span>
              <ArrowUpRight size={20} color="#3b82f6" />
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--navy-900)', fontFamily: 'var(--font-mono)' }}>
              {totalDisbursed} <span style={{ fontSize: '1.1rem', color: '#2563eb', fontWeight: 600 }}>ETH</span>
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--navy-500)', marginTop: '0.4rem', display: 'block' }}>
              Released to verified beneficiaries upon milestones
            </span>
          </div>

          <div className="card" style={{ padding: '1.75rem', borderLeft: '4px solid #10b981' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-500)', textTransform: 'uppercase' }}>
                Remaining Vault Balance
              </span>
              <ShieldCheck size={20} color="#10b981" />
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#059669', fontFamily: 'var(--font-mono)' }}>
              {remainingFunds} <span style={{ fontSize: '1.1rem', color: '#059669', fontWeight: 600 }}>ETH</span>
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--navy-500)', marginTop: '0.4rem', display: 'block' }}>
              Available in contract escrow for upcoming milestones
            </span>
          </div>
        </div>

        {/* Contract Architecture Status Card */}
        <div className="card" style={{ padding: '2rem', marginBottom: '2.5rem', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="brand-icon-box" style={{ background: 'var(--primary-700)' }}>
                <Cpu size={22} color="#ffffff" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--navy-900)' }}>Sepolia Smart Contract Binding</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--navy-500)' }}>
                  Verified smart contract deployed on Ethereum Sepolia Testnet
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className={`badge ${contractStatus.isConfigured ? 'badge-green' : 'badge-warning'}`}>
                {contractStatus.isConfigured ? 'Deployed & Verified' : 'Awaiting Deployment'}
              </span>
              <button 
                onClick={fetchOverview} 
                className="btn btn-outline btn-sm"
                title="Refresh metrics from blockchain"
                style={{ padding: '0.35rem 0.65rem' }}
              >
                <RefreshCw size={13} className={loading ? 'spin-icon' : ''} />
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                Target Network
              </div>
              <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--navy-900)', marginTop: '0.2rem' }}>
                Ethereum Sepolia Testnet
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                Chain ID
              </div>
              <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--navy-900)', marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
                {SEPOLIA_CHAIN_ID} (0xaa36a7)
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                Admin Governance
              </div>
              <div style={{ fontSize: '0.85rem', fontFamily: 'var(--font-mono)', color: 'var(--navy-700)', marginTop: '0.2rem' }}>
                {data?.onChainStats?.adminAddress ? `${data.onChainStats.adminAddress.substring(0, 8)}...${data.onChainStats.adminAddress.substring(36)}` : 'Deployer Admin'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                Administrative Fee
              </div>
              <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--primary-700)', marginTop: '0.2rem' }}>
                0.0% (Zero Middlemen)
              </div>
            </div>
          </div>

          <div style={{ padding: '0.85rem 1rem', backgroundColor: 'var(--navy-50)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', color: 'var(--navy-700)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              Contract Address:{' '}
              <strong style={{ fontFamily: 'var(--font-mono)' }}>
                {CHARITY_CONTRACT_ADDRESS || '0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a'}
              </strong>
            </div>
            <a 
              href={`${EXPLORER_URL}/address/${CHARITY_CONTRACT_ADDRESS || '0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a'}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-outline-green btn-sm"
              style={{ fontSize: '0.78rem' }}
            >
              <span>View On Etherscan</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {/* Tab Navigation for Ledger Views */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--border-light)', paddingBottom: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('disbursements')}
            className="btn btn-sm"
            style={{
              background: activeTab === 'disbursements' ? 'var(--primary-700)' : 'transparent',
              color: activeTab === 'disbursements' ? '#ffffff' : 'var(--navy-700)',
              fontWeight: 600,
              borderRadius: 'var(--radius-sm)'
            }}
          >
            Grant Disbursements ({disbursements.length})
          </button>
          <button
            onClick={() => setActiveTab('donations')}
            className="btn btn-sm"
            style={{
              background: activeTab === 'donations' ? 'var(--primary-700)' : 'transparent',
              color: activeTab === 'donations' ? '#ffffff' : 'var(--navy-700)',
              fontWeight: 600,
              borderRadius: 'var(--radius-sm)'
            }}
          >
            Donation Records ({donations.length})
          </button>
          <button
            onClick={() => setActiveTab('campaigns')}
            className="btn btn-sm"
            style={{
              background: activeTab === 'campaigns' ? 'var(--primary-700)' : 'transparent',
              color: activeTab === 'campaigns' ? '#ffffff' : 'var(--navy-700)',
              fontWeight: 600,
              borderRadius: 'var(--radius-sm)'
            }}
          >
            Campaign-Wise Breakdown
          </button>
        </div>

        {/* 1. Verified Grant Disbursements Table */}
        {activeTab === 'disbursements' && (
          <div className="table-card">
            <div className="table-card-header">
              <div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--navy-900)' }}>
                  Verified Grant Disbursements Ledger
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', margin: 0 }}>
                  Cryptographically audited milestone payouts released directly to beneficiary wallets.
                </p>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Campaign & NGO</th>
                    <th>Milestone Objective</th>
                    <th>Grant Released</th>
                    <th>Timestamp</th>
                    <th>Sepolia Tx Hash</th>
                    <th>Audit Proof</th>
                  </tr>
                </thead>
                <tbody>
                  {disbursements.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{item.campaign}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)' }}>{item.ngo}</div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.88rem', color: 'var(--navy-800)' }}>{item.milestone}</span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 800, color: 'var(--navy-900)', fontSize: '0.95rem' }}>
                          {item.disbursedEth} <span style={{ fontSize: '0.75rem', color: 'var(--primary-700)' }}>ETH</span>
                        </span>
                      </td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--navy-600)' }}>
                        {new Date(item.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--navy-600)' }}>
                          {item.txHash ? `${item.txHash.substring(0, 8)}...${item.txHash.substring(item.txHash.length - 6)}` : 'Confirmed'}
                        </span>
                      </td>
                      <td>
                        <a
                          href={`${EXPLORER_URL}/tx/${item.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-green btn-sm"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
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
        )}

        {/* 2. Confirmed Donations Table */}
        {activeTab === 'donations' && (
          <div className="table-card">
            <div className="table-card-header">
              <div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--navy-900)' }}>
                  Confirmed Donor Contributions Ledger
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', margin: 0 }}>
                  Sepolia transactions contributed by public donors into transparent escrow.
                </p>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Campaign</th>
                    <th>Donor Wallet</th>
                    <th>Amount Donated</th>
                    <th>Timestamp</th>
                    <th>Transaction Hash</th>
                    <th>Audit Proof</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{item.campaign}</div>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--navy-700)' }}>
                          {item.donorAddress ? `${item.donorAddress.substring(0, 8)}...${item.donorAddress.substring(item.donorAddress.length - 6)}` : '0x...'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 800, color: '#059669', fontSize: '0.95rem' }}>
                          +{item.amountEth} <span style={{ fontSize: '0.75rem' }}>ETH</span>
                        </span>
                      </td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--navy-600)' }}>
                        {new Date(item.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--navy-600)' }}>
                          {item.txHash ? `${item.txHash.substring(0, 8)}...${item.txHash.substring(item.txHash.length - 6)}` : 'Confirmed'}
                        </span>
                      </td>
                      <td>
                        <a
                          href={`${EXPLORER_URL}/tx/${item.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-green btn-sm"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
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
        )}

        {/* 3. Campaign-Wise Financial Audit */}
        {activeTab === 'campaigns' && (
          <div className="table-card">
            <div className="table-card-header">
              <div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--navy-900)' }}>
                  Campaign-Wise Balance & Disbursement Audit
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', margin: 0 }}>
                  Detailed comparison: Total Donated vs. Total Disbursed = Remaining Escrow Funds.
                </p>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Campaign Name</th>
                    <th>Total Donated</th>
                    <th>Total Disbursed</th>
                    <th>Remaining In Escrow</th>
                    <th>Allocation Health</th>
                  </tr>
                </thead>
                <tbody>
                  {campaignBreakdown.map((c) => {
                    const pctDisbursed = c.donatedEth > 0 ? Math.round((c.disbursedEth / c.donatedEth) * 100) : 0;
                    return (
                      <tr key={c.campaignId}>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{c.title}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)' }}>Campaign #{c.campaignId}</div>
                        </td>
                        <td>
                          <span style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{c.donatedEth} ETH</span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 700, color: '#2563eb' }}>{c.disbursedEth} ETH</span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 800, color: '#059669' }}>{c.remainingEth} ETH</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ width: '80px', height: '6px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                              <div style={{ width: `${Math.min(pctDisbursed, 100)}%`, height: '100%', background: 'var(--primary-600)' }}></div>
                            </div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--navy-600)' }}>{pctDisbursed}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Call to action */}
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link to="/campaigns" className="btn btn-primary btn-lg">
            <span>Pledge to an Audited Campaign</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Transparency;
