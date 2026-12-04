import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { executeApproveGrant, executeRejectGrant, executeDisburseGrant } from '../services/contractService';
import { formatAddress } from '../services/walletService';
import { getExplorerTxUrl } from '../config/contractConfig';
import { 
  ShieldCheck, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  Send, 
  RefreshCw, 
  ExternalLink, 
  AlertTriangle,
  Building,
  FileCheck2,
  Lock
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:5000';

const AdminDashboard = () => {
  const { currentUser, authToken } = useAuth();
  const { account, signer, isSepolia, connect, switchNetwork } = useWallet();

  const [activeTab, setActiveTab] = useState('grants'); // 'grants' | 'ngos' | 'campaigns'
  const [grants, setGrants] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionPendingId, setActionPendingId] = useState(null);
  const [message, setMessage] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [grantsRes, ngosRes, campaignsRes] = await Promise.all([
        fetch(`${API_BASE}/api/grants`),
        fetch(`${API_BASE}/api/auth/ngos`),
        fetch(`${API_BASE}/api/campaigns`)
      ]);

      if (grantsRes.ok) {
        const data = await grantsRes.json();
        setGrants(data.data || []);
      }
      if (ngosRes.ok) {
        const data = await ngosRes.json();
        setNgos(data.data || []);
      }
      if (campaignsRes.ok) {
        const data = await campaignsRes.json();
        setCampaigns(data.data || []);
      }
    } catch (err) {
      console.warn('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApprove = async (grant) => {
    if (!account) {
      await connect();
      return;
    }
    if (!isSepolia) {
      await switchNetwork();
      return;
    }

    setActionPendingId(grant._id || grant.onChainRequestId);
    setMessage(null);

    try {
      // 1. If on-chain request ID exists, execute on Sepolia smart contract
      const reqId = grant.onChainRequestId || 1;
      const onChainResult = await executeApproveGrant(reqId, signer);

      if (!onChainResult.success) {
        setMessage({ type: 'error', text: onChainResult.error || 'On-chain approval failed' });
        setActionPendingId(null);
        return;
      }

      // 2. Update status in MongoDB
      if (grant._id && !grant._id.startsWith('grant_')) {
        await fetch(`${API_BASE}/api/grants/${grant._id}/review`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
          },
          body: JSON.stringify({ status: 'Approved', reviewNotes: 'Approved by Administrator via Sepolia' })
        });
      }

      setMessage({ 
        type: 'success', 
        text: `Grant approved on-chain! Tx: ${onChainResult.txHash}`, 
        txHash: onChainResult.txHash 
      });

      // Update local state
      setGrants(prev => prev.map(g => (g._id === grant._id ? { ...g, status: 'Approved' } : g)));
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionPendingId(null);
    }
  };

  const handleDisburse = async (grant) => {
    if (!account) {
      await connect();
      return;
    }
    if (!isSepolia) {
      await switchNetwork();
      return;
    }

    setActionPendingId(grant._id || grant.onChainRequestId);
    setMessage(null);

    try {
      const reqId = grant.onChainRequestId || 1;
      const onChainResult = await executeDisburseGrant(reqId, signer);

      if (!onChainResult.success) {
        setMessage({ type: 'error', text: onChainResult.error || 'On-chain disbursement failed' });
        setActionPendingId(null);
        return;
      }

      // Update status in MongoDB
      if (grant._id && !grant._id.startsWith('grant_')) {
        await fetch(`${API_BASE}/api/grants/${grant._id}/disburse`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
          },
          body: JSON.stringify({ proofTxHash: onChainResult.txHash })
        });
      }

      setMessage({ 
        type: 'success', 
        text: `Funds successfully transferred to beneficiary wallet on Sepolia!`, 
        txHash: onChainResult.txHash 
      });

      setGrants(prev => prev.map(g => (g._id === grant._id ? { ...g, status: 'Disbursed', proofTxHash: onChainResult.txHash } : g)));
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionPendingId(null);
    }
  };

  const handleVerifyNgo = async (ngo, isVerified) => {
    setActionPendingId(ngo._id);
    setMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/auth/ngos/${ngo._id}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify({ isVerified })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMessage({ type: 'error', text: data.message || 'Failed to update NGO verification status. Make sure you are signed in as Admin.' });
      } else {
        setNgos(prev => prev.map(n => (n._id === ngo._id ? data.data : n)));
        setMessage({
          type: 'success',
          text: `${ngo.name} has been ${isVerified ? 'verified' : 'unverified'} successfully!`
        });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionPendingId(null);
    }
  };

  const handleReject = async (grant) => {
    if (!account) {
      await connect();
      return;
    }
    setActionPendingId(grant._id || grant.onChainRequestId);
    setMessage(null);

    try {
      const reqId = grant.onChainRequestId || 1;
      const onChainResult = await executeRejectGrant(reqId, signer);

      if (grant._id && !grant._id.startsWith('grant_')) {
        await fetch(`${API_BASE}/api/grants/${grant._id}/review`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
          },
          body: JSON.stringify({ status: 'Rejected', reviewNotes: 'Rejected by Administrator' })
        });
      }

      setMessage({ type: 'info', text: 'Grant request has been rejected on-chain.' });
      setGrants(prev => prev.map(g => (g._id === grant._id ? { ...g, status: 'Rejected' } : g)));
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionPendingId(null);
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-subtle)', minHeight: 'calc(100vh - 72px - 280px)', padding: '3rem 0 5rem' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-green">Administrative Protocol</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--navy-500)' }}>Sepolia Smart Contract Controller</span>
            </div>
            <h1 style={{ fontSize: '2.2rem', color: 'var(--navy-900)' }}>Administrator Governance Dashboard</h1>
            <p style={{ color: 'var(--navy-600)', fontSize: '0.95rem' }}>
              Review grant disbursement requests, verify NGO credentials, and execute cryptographic fund releases.
            </p>
          </div>

          <button onClick={fetchDashboardData} className="btn btn-outline btn-sm" disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh State</span>
          </button>
        </div>

        {/* Status Message Notification */}
        {message && (
          <div className={`info-notice ${message.type === 'error' ? 'warning' : ''}`} style={{ marginBottom: '1.5rem' }}>
            {message.type === 'error' ? <AlertTriangle size={18} color="#b45309" /> : <CheckCircle2 size={18} color="var(--primary-700)" />}
            <div>
              <strong>{message.text}</strong>
              {message.txHash && (
                <div style={{ marginTop: '0.25rem' }}>
                  <a href={getExplorerTxUrl(message.txHash)} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem' }}>
                    <span>View on Sepolia Etherscan</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab Selector */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
          <button
            onClick={() => setActiveTab('grants')}
            className={`btn btn-sm ${activeTab === 'grants' ? 'btn-primary' : 'btn-outline'}`}
          >
            <FileCheck2 size={14} />
            <span>Grant Requests ({grants.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('ngos')}
            className={`btn btn-sm ${activeTab === 'ngos' ? 'btn-primary' : 'btn-outline'}`}
          >
            <Building size={14} />
            <span>Registered NGOs ({ngos.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('campaigns')}
            className={`btn btn-sm ${activeTab === 'campaigns' ? 'btn-primary' : 'btn-outline'}`}
          >
            <Sparkles size={14} />
            <span>Active Campaigns ({campaigns.length})</span>
          </button>
        </div>

        {/* TAB 1: GRANT REQUESTS */}
        {activeTab === 'grants' && (
          <div className="table-card">
            <div className="table-card-header">
              <div>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)' }}>Milestone Grant Requests</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', margin: 0 }}>
                  Funds remain locked in contract escrow until you authorize on-chain disbursement.
                </p>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Milestone & Campaign</th>
                    <th>Grant Amount</th>
                    <th>Beneficiary Address</th>
                    <th>Status</th>
                    <th>On-Chain Proof</th>
                    <th style={{ textAlign: 'right' }}>Admin Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {grants.map((grant) => {
                    const isPending = grant.status === 'Pending';
                    const isApproved = grant.status === 'Approved';
                    const isDisbursed = grant.status === 'Disbursed';
                    const isActing = actionPendingId === (grant._id || grant.onChainRequestId);

                    return (
                      <tr key={grant._id || grant.onChainRequestId}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                            {grant.milestoneDescription}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)' }}>
                            Campaign: {grant.campaignTitle || `ID #${grant.campaignOnChainId || 1}`}
                          </div>
                        </td>
                        <td>
                          <span style={{ fontWeight: 800, color: 'var(--primary-800)', fontSize: '1rem' }}>
                            {grant.amountEth} ETH
                          </span>
                        </td>
                        <td>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                            {formatAddress(grant.beneficiaryAddress)}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${
                            isDisbursed ? 'badge-green' : isApproved ? 'badge-blue' : grant.status === 'Rejected' ? 'badge-warning' : 'badge-slate'
                          }`}>
                            {grant.status}
                          </span>
                        </td>
                        <td>
                          {grant.proofTxHash ? (
                            <a 
                              href={getExplorerTxUrl(grant.proofTxHash)} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="btn btn-outline-green btn-sm"
                              style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                            >
                              <span>Proof Hash</span>
                              <ExternalLink size={11} />
                            </a>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--navy-400)' }}>Awaiting Release</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                            {isPending && (
                              <>
                                <button
                                  onClick={() => handleApprove(grant)}
                                  disabled={isActing}
                                  className="btn btn-primary btn-sm"
                                  style={{ padding: '0.35rem 0.75rem' }}
                                >
                                  {isActing ? <RefreshCw size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
                                  <span>Approve</span>
                                </button>
                                <button
                                  onClick={() => handleReject(grant)}
                                  disabled={isActing}
                                  className="btn btn-outline btn-sm"
                                  style={{ padding: '0.35rem 0.75rem', color: '#b91c1c', borderColor: '#fca5a5' }}
                                >
                                  <XCircle size={13} />
                                  <span>Reject</span>
                                </button>
                              </>
                            )}

                            {isApproved && (
                              <button
                                onClick={() => handleDisburse(grant)}
                                disabled={isActing}
                                className="btn btn-primary btn-sm"
                                style={{ backgroundColor: '#2563eb', padding: '0.35rem 0.85rem' }}
                              >
                                {isActing ? <RefreshCw size={13} className="animate-spin" /> : <Send size={13} />}
                                <span>Disburse ETH</span>
                              </button>
                            )}

                            {isDisbursed && (
                              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--primary-700)' }}>
                                Transferred
                              </span>
                            )}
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

        {/* TAB 2: REGISTERED NGOS */}
        {activeTab === 'ngos' && (
          <div className="table-card">
            <div className="table-card-header">
              <div>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)' }}>Verified Non-Governmental Organizations</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', margin: 0 }}>
                  Organizations authorized to launch milestone-escrowed charity programs.
                </p>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Organization</th>
                    <th>Registration No.</th>
                    <th>Wallet Address</th>
                    <th>Official Website</th>
                    <th>Verification</th>
                    <th style={{ textAlign: 'right' }}>Admin Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ngos.map((ngo) => (
                    <tr key={ngo._id || ngo.email}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={ngo.ngoDetails?.image || 'https://images.unsplash.com/photo-1538300342682-cf57afb97285?auto=format&fit=crop&w=200&q=80'}
                            alt={ngo.name}
                            style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-md)', objectFit: 'cover', flexShrink: 0, border: '1px solid var(--border-light)' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{ngo.name}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)' }}>{ngo.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>
                          {ngo.ngoDetails?.registrationNumber || 'NGO-REG-2024'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                          {formatAddress(ngo.walletAddress)}
                        </span>
                      </td>
                      <td>
                        {ngo.ngoDetails?.website ? (
                          <a href={ngo.ngoDetails.website} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}>
                            <span>Website</span>
                            <ExternalLink size={12} />
                          </a>
                        ) : (
                          <span style={{ color: 'var(--navy-400)', fontSize: '0.85rem' }}>—</span>
                        )}
                      </td>
                      <td>
                        {ngo.ngoDetails?.isVerified !== false ? (
                          <span className="badge badge-green">
                            <CheckCircle2 size={12} />
                            <span>Verified Partner</span>
                          </span>
                        ) : (
                          <span className="badge badge-warning">
                            <span>Pending Verification</span>
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {ngo.ngoDetails?.isVerified === false ? (
                          <button
                            onClick={() => handleVerifyNgo(ngo, true)}
                            disabled={actionPendingId === ngo._id}
                            className="btn btn-primary btn-sm"
                            style={{ padding: '0.35rem 0.75rem' }}
                          >
                            <CheckCircle2 size={13} />
                            <span>{actionPendingId === ngo._id ? 'Verifying...' : 'Verify NGO'}</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleVerifyNgo(ngo, false)}
                            disabled={actionPendingId === ngo._id}
                            className="btn btn-outline btn-sm"
                            style={{ padding: '0.35rem 0.75rem', color: '#b91c1c', borderColor: '#fca5a5' }}
                          >
                            <span>Revoke</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CAMPAIGNS */}
        {activeTab === 'campaigns' && (
          <div className="table-card">
            <div className="table-card-header">
              <div>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)' }}>Active Escrow Campaigns</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', margin: 0 }}>
                  Active programs bound to the Sepolia Charity contract.
                </p>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Title & NGO</th>
                    <th>Category</th>
                    <th>Raised / Target</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((camp) => (
                    <tr key={camp.id || camp._id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{camp.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)' }}>NGO: {camp.ngoName}</div>
                      </td>
                      <td>
                        <span className="badge badge-green">{camp.category}</span>
                      </td>
                      <td>
                        <strong>{camp.collectedAmountEth || 0} ETH</strong> / {camp.targetAmountEth} ETH
                      </td>
                      <td>
                        <span className="badge badge-green">{camp.status || 'Active'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
