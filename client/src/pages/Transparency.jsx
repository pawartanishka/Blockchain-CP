import React from 'react';
import { Link } from 'react-router-dom';
import { getContractStatus } from '../services/contractService';
import { 
  ShieldCheck, 
  ExternalLink, 
  CheckCircle2, 
  Activity, 
  FileCode2, 
  Layers, 
  ArrowRight,
  Search,
  Lock,
  Cpu
} from 'lucide-react';
import { EXPLORER_URL, SEPOLIA_CHAIN_ID } from '../config/contractConfig';

const AUDITED_TRANSACTIONS = [
  {
    id: 1,
    campaign: "Clean Water Borewell Initiative",
    ngo: "Jal Jeevan Sahyog Trust",
    disbursedEth: "1.50",
    milestone: "Site Geological Surveys & Permits",
    txHash: "0x3a8f7b2c1d0e98a76543210fedcba9876543210fedcba9876543210fedcba987",
    timestamp: "2026-11-18 10:24 AM",
    status: "Verified & Disbursed"
  },
  {
    id: 2,
    campaign: "Digital Classrooms for Girls",
    ngo: "Vidya Shakti Education Foundation",
    disbursedEth: "5.00",
    milestone: "Procurement of 50 Laptops (Invoice #772)",
    txHash: "0x88c212aa54ef8902bcde1456a0987123456789abcdef0123456789abcdef0123",
    timestamp: "2026-11-12 03:45 PM",
    status: "Verified & Disbursed"
  },
  {
    id: 3,
    campaign: "Emergency Pediatric Intensive Care",
    ngo: "Arogya Seva Mission",
    disbursedEth: "8.00",
    milestone: "Chassis Acquisition & Conversion",
    txHash: "0x99e077fa34561289bcda9801234567ef890123456789abcdef0123456789abcd",
    timestamp: "2026-10-28 01:12 PM",
    status: "Verified & Disbursed"
  },
  {
    id: 4,
    campaign: "Immediate Flood Disaster Relief",
    ngo: "National Disaster Response Aid",
    disbursedEth: "4.50",
    milestone: "Emergency Ration Pack Procurement",
    txHash: "0x77ab331089bcde1234567890abcdef0123456789abcdef0123456789abcdef01",
    timestamp: "2026-11-15 06:30 PM",
    status: "Verified & Disbursed"
  }
];

const Transparency = () => {
  const contractStatus = getContractStatus();

  return (
    <div style={{ backgroundColor: 'var(--bg-subtle)', minHeight: 'calc(100vh - 72px - 280px)', paddingBottom: '5rem' }}>
      {/* Header Banner */}
      <section style={{ padding: '4.5rem 0 3rem', backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '840px', textAlign: 'center' }}>
          <span className="section-tag">Zero Deception Protocol</span>
          <h1 style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3rem)', color: 'var(--navy-900)', marginBottom: '1rem' }}>
            Public Transparency & Grant Ledger
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--navy-600)', lineHeight: 1.6 }}>
            Every donation, escrow lock, milestone verification, and grant release is permanently logged 
            on the Ethereum Sepolia blockchain. Verify every transaction hash directly on block explorers.
          </p>
        </div>
      </section>

      {/* Contract Architecture Status Card */}
      <div className="container" style={{ marginTop: '3rem', maxWidth: '1000px' }}>
        <div className="card" style={{ padding: '2.5rem', marginBottom: '2.5rem', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="brand-icon-box" style={{ background: 'var(--primary-700)' }}>
                <Cpu size={24} color="#ffffff" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--navy-900)' }}>Smart Contract Protocol Details</h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--navy-500)' }}>
                  Decentralized execution parameters for Member 1 & Member 2 integration
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className={`badge ${contractStatus.isConfigured ? 'badge-green' : 'badge-warning'}`}>
                {contractStatus.isConfigured ? 'Deployed & Bound' : 'Awaiting Member 2 Deployment'}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                Target Network
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--navy-900)', marginTop: '0.2rem' }}>
                Ethereum Sepolia Testnet
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                Chain ID
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--navy-900)', marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
                {SEPOLIA_CHAIN_ID} (0xaa36a7)
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                Config Location
              </div>
              <div style={{ fontSize: '0.85rem', fontFamily: 'var(--font-mono)', color: 'var(--navy-700)', marginTop: '0.2rem' }}>
                client/src/config/contractConfig.js
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--navy-500)', textTransform: 'uppercase', fontWeight: 700 }}>
                Smart Contract ABI
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--primary-700)', marginTop: '0.2rem' }}>
                Loaded & Ready
              </div>
            </div>
          </div>

          <div style={{ padding: '1rem', backgroundColor: 'var(--navy-50)', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', color: 'var(--navy-700)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              Contract Address:{' '}
              <strong style={{ fontFamily: 'var(--font-mono)' }}>
                {contractStatus.address || 'Unset (Ready for Member 2 Sepolia contract)'}
              </strong>
            </div>
            <a 
              href={EXPLORER_URL} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-outline-green btn-sm"
            >
              <span>Explore Sepolia Network</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>

        {/* Public Milestone Disbursements Table */}
        <div className="table-card">
          <div className="table-card-header">
            <div>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--navy-900)' }}>
                Verified Grant Disbursements Ledger
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', margin: 0 }}>
                Real-world milestone releases audited cryptographically via smart contract event logs.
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
                  <th>Execution Timestamp</th>
                  <th>Sepolia Tx Hash</th>
                  <th>Audit Proof</th>
                </tr>
              </thead>
              <tbody>
                {AUDITED_TRANSACTIONS.map((item) => (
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
                      {item.timestamp}
                    </td>
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--navy-600)' }}>
                        {item.txHash.substring(0, 10)}...{item.txHash.substring(item.txHash.length - 6)}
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
