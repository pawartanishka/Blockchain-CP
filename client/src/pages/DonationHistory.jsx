import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '../context/WalletContext';
import { getDonationHistory } from '../services/campaignService';
import { formatAddress } from '../services/walletService';
import { getExplorerTxUrl } from '../config/contractConfig';
import { 
  History, 
  ExternalLink, 
  Copy, 
  Check, 
  CheckCircle2, 
  ArrowLeft, 
  Search,
  HeartHandshake
} from 'lucide-react';
import '../styles/dashboard.css';

const DonationHistory = () => {
  const { account } = useWallet();
  const [donations, setDonations] = useState([]);
  const [copiedHash, setCopiedHash] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setDonations(getDonationHistory(account));
  }, [account]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const filtered = donations.filter(d => 
    d.campaignTitle.toLowerCase().includes(search.toLowerCase()) ||
    d.txHash.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: '3.5rem 0 5rem', backgroundColor: 'var(--bg-subtle)', minHeight: 'calc(100vh - 72px - 280px)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', color: 'var(--navy-600)', fontWeight: 600 }}>
                <ArrowLeft size={14} /> Back to Dashboard
              </Link>
            </div>
            <h1 style={{ fontSize: '2.2rem', color: 'var(--navy-900)' }}>
              Complete Donation History
            </h1>
            <p style={{ color: 'var(--navy-500)', fontSize: '0.95rem' }}>
              Cryptographically verified grants recorded on Ethereum Sepolia Testnet.
            </p>
          </div>

          <Link to="/campaigns" className="btn btn-primary btn-sm">
            <HeartHandshake size={15} />
            <span>Pledge to a Campaign</span>
          </Link>
        </div>

        {/* Filter bar */}
        <div style={{ marginBottom: '1.5rem', maxWidth: '420px', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--navy-400)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.75rem' }}
            placeholder="Filter by campaign name or tx hash..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Table Card */}
        <div className="table-card">
          <div className="table-card-header">
            <div>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--navy-900)' }}>Transaction Records</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--navy-500)' }}>
                Showing {filtered.length} verified transactions
              </span>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Campaign Name</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Transaction Hash</th>
                  <th>Wallet Address</th>
                  <th>Status</th>
                  <th>Sepolia Explorer</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                        {tx.campaignTitle}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 800, color: 'var(--navy-900)' }}>
                        {tx.amountEth} <span style={{ fontSize: '0.8rem', color: 'var(--primary-700)' }}>ETH</span>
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
                          title="Copy hash"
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
                        <span>View on Etherscan</span>
                        <ExternalLink size={12} />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationHistory;
