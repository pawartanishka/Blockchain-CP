import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useWallet } from '../context/WalletContext';
import { getAllCampaigns, getCampaignById, saveDonationRecord } from '../services/campaignService';
import { executeContractDonation, getContractStatus } from '../services/contractService';
import { getExplorerTxUrl } from '../config/contractConfig';
import { formatAddress } from '../services/walletService';
import { 
  HeartHandshake, 
  Wallet, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink, 
  RefreshCw, 
  ShieldAlert, 
  Info,
  ArrowRight
} from 'lucide-react';
import ProgressBar from '../components/ProgressBar';

const PRESET_AMOUNTS = ['0.01', '0.05', '0.10', '0.25', '0.50'];

const Donate = () => {
  const [searchParams] = useSearchParams();
  const queryCampaignId = searchParams.get('id');

  const { account, balance, isSepolia, signer, connect, switchNetwork } = useWallet();
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState(queryCampaignId || '');
  const [amount, setAmount] = useState('0.05');
  const [status, setStatus] = useState('idle'); // 'idle' | 'pending' | 'success' | 'error' | 'not_configured'
  const [txHash, setTxHash] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const contractStatus = getContractStatus();

  useEffect(() => {
    getAllCampaigns().then((data) => {
      setCampaigns(data);
      if (!selectedCampaignId && data.length > 0) {
        setSelectedCampaignId(data[0].id.toString());
      }
    });
  }, []);

  useEffect(() => {
    if (queryCampaignId) {
      setSelectedCampaignId(queryCampaignId);
    }
  }, [queryCampaignId]);

  const currentCampaign = campaigns.find(c => c.id.toString() === selectedCampaignId.toString());

  const handleDonate = async () => {
    if (!account) {
      await connect();
      return;
    }

    if (!isSepolia) {
      await switchNetwork();
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setErrorMessage('Please enter a valid amount greater than 0 ETH.');
      setStatus('error');
      return;
    }

    if (parseFloat(amount) > parseFloat(balance)) {
      setErrorMessage(`Insufficient Sepolia ETH balance (${balance} ETH available).`);
      setStatus('error');
      return;
    }

    if (!contractStatus.isConfigured) {
      setStatus('not_configured');
      setErrorMessage('Smart Contract address is not configured in client/src/config/contractConfig.js. Frontend integration is ready for Member 2 deployment.');
      return;
    }

    try {
      setStatus('pending');
      const result = await executeContractDonation(currentCampaign.id, amount, signer);

      if (result.success) {
        setTxHash(result.txHash);
        setStatus('success');
        saveDonationRecord({
          campaignId: currentCampaign.id,
          campaignTitle: currentCampaign.title,
          amountEth: amount,
          walletAddress: account,
          txHash: result.txHash,
          network: 'Sepolia'
        });
      } else {
        setStatus('error');
        setErrorMessage(result.error || 'Transaction failed.');
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message || 'Transaction error.');
    }
  };

  const handlePrototypeSimulation = () => {
    const demoTx = `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`;
    saveDonationRecord({
      campaignId: currentCampaign.id,
      campaignTitle: currentCampaign.title,
      amountEth: amount,
      walletAddress: account || '0xDemoDonor...Address',
      txHash: demoTx,
      network: 'Sepolia (Simulated)'
    });
    setTxHash(demoTx);
    setStatus('success');
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem', backgroundColor: 'var(--bg-subtle)' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="section-tag">Decentralized Giving</span>
          <h1 style={{ fontSize: '2.4rem', color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
            Direct On-Chain Donation
          </h1>
          <p style={{ color: 'var(--navy-600)', fontSize: '1.05rem' }}>
            Empower verified community programs with milestone-locked smart grant disbursements on Sepolia.
          </p>
        </div>

        <div className="card" style={{ padding: '2.5rem' }}>
          {/* Campaign Selector */}
          <div className="form-group">
            <label className="form-label">Select Campaign to Support</label>
            <select
              className="form-select"
              value={selectedCampaignId}
              onChange={(e) => {
                setSelectedCampaignId(e.target.value);
                setStatus('idle');
              }}
              style={{ fontSize: '1rem', fontWeight: 600 }}
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} — ({c.category} | {c.ngoName})
                </option>
              ))}
            </select>
          </div>

          {/* Selected Campaign Mini Card */}
          {currentCampaign && (
            <div 
              style={{
                backgroundColor: 'var(--navy-50)',
                border: '1px solid var(--navy-200)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.25rem',
                marginBottom: '1.75rem',
                display: 'flex',
                gap: '1.25rem',
                alignItems: 'center'
              }}
            >
              <img 
                src={currentCampaign.image} 
                alt={currentCampaign.title}
                style={{ width: '90px', height: '90px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-green">{currentCampaign.category}</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-600)' }}>
                    NGO: {currentCampaign.ngoName}
                  </span>
                </div>
                <h4 style={{ fontSize: '1rem', color: 'var(--navy-900)', margin: '0.4rem 0' }}>
                  {currentCampaign.title}
                </h4>
                <ProgressBar value={currentCampaign.collectedAmountEth} max={currentCampaign.targetAmountEth} height="6px" />
              </div>
            </div>
          )}

          {/* Connected Wallet State */}
          <div 
            style={{
              padding: '1rem 1.25rem',
              backgroundColor: '#ffffff',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Wallet size={20} color="var(--primary-700)" />
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Donor Wallet
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', fontWeight: 600 }}>
                  {account ? formatAddress(account) : 'MetaMask Not Connected'}
                </div>
              </div>
            </div>

            {account ? (
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Sepolia Balance
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                  {balance} <span style={{ fontSize: '0.85rem', color: 'var(--primary-700)' }}>ETH</span>
                </div>
              </div>
            ) : (
              <button onClick={connect} className="btn btn-outline-green btn-sm">
                Connect Wallet
              </button>
            )}
          </div>

          {/* Amount Input */}
          <div className="form-group">
            <label className="form-label">Pledge Amount (Sepolia ETH)</label>
            <div style={{ position: 'relative' }}>
              <input
                type="number"
                step="0.01"
                min="0.001"
                className="form-input"
                style={{ fontSize: '1.25rem', fontWeight: 700, paddingRight: '4.5rem' }}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                disabled={status === 'pending'}
              />
              <span style={{ position: 'absolute', right: '1.25rem', top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: 'var(--primary-700)' }}>
                ETH
              </span>
            </div>

            {/* Quick Presets */}
            <div className="preset-amount-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', marginTop: '0.75rem' }}>
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`preset-btn ${amount === preset ? 'active' : ''}`}
                  onClick={() => {
                    setAmount(preset);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  disabled={status === 'pending'}
                >
                  {preset} ETH
                </button>
              ))}
            </div>
          </div>

          {/* Status Display Area */}
          {status === 'pending' && (
            <div className="status-box pending" style={{ marginBottom: '1.5rem' }}>
              <RefreshCw size={28} className="animate-spin" />
              <div>
                <strong>Broadcasting to Ethereum Sepolia...</strong>
                <p style={{ margin: 0, fontSize: '0.85rem' }}>Confirm in MetaMask and await 1 block confirmation.</p>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="status-box success" style={{ marginBottom: '1.5rem' }}>
              <CheckCircle2 size={32} color="var(--primary-600)" />
              <div>
                <strong style={{ fontSize: '1.1rem' }}>Pledge Successful!</strong>
                <p style={{ margin: '0.25rem 0 0.5rem', fontSize: '0.9rem' }}>
                  Your donation of <strong>{amount} ETH</strong> is recorded.
                </p>
                {txHash && (
                  <a
                    href={getExplorerTxUrl(txHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-green btn-sm"
                    style={{ fontSize: '0.8rem' }}
                  >
                    <span>View on Sepolia Etherscan</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="status-box error" style={{ marginBottom: '1.5rem' }}>
              <AlertTriangle size={24} />
              <div>
                <strong>Transaction Failed</strong>
                <p style={{ margin: 0, fontSize: '0.85rem' }}>{errorMessage}</p>
              </div>
            </div>
          )}

          {status === 'not_configured' && (
            <div className="status-box unconfigured" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldAlert size={20} color="#b45309" />
                <strong>Smart Contract Address Awaiting Deployment</strong>
              </div>
              <p style={{ fontSize: '0.85rem', margin: '0.4rem 0' }}>{errorMessage}</p>
              <button 
                type="button" 
                onClick={handlePrototypeSimulation} 
                className="btn btn-outline btn-sm"
                style={{ borderColor: '#d97706', color: '#92400e', marginTop: '0.5rem' }}
              >
                Record Local Test Donation (Academic Demonstration)
              </button>
            </div>
          )}

          {/* Action Button */}
          {!account ? (
            <button onClick={connect} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              <Wallet size={18} />
              <span>Connect MetaMask to Donate</span>
            </button>
          ) : !isSepolia ? (
            <button onClick={switchNetwork} className="btn btn-warning btn-lg" style={{ width: '100%', backgroundColor: '#f59e0b', color: '#ffffff' }}>
              <AlertTriangle size={18} />
              <span>Switch Network to Sepolia</span>
            </button>
          ) : status !== 'success' ? (
            <button 
              onClick={handleDonate} 
              disabled={status === 'pending' || !amount || parseFloat(amount) <= 0}
              className="btn btn-primary btn-lg" 
              style={{ width: '100%' }}
            >
              <HeartHandshake size={20} />
              <span>Pledge {amount} ETH to Campaign</span>
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/dashboard" className="btn btn-primary btn-lg" style={{ flex: 1 }}>
                <span>View in Donor Dashboard</span>
                <ArrowRight size={18} />
              </Link>
              <button onClick={() => setStatus('idle')} className="btn btn-outline btn-lg">
                Donate Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Donate;
