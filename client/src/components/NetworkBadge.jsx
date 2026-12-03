import React from 'react';
import { useWallet } from '../context/WalletContext';
import { RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';

const NetworkBadge = () => {
  const { account, chainId, isSepolia, switchNetwork } = useWallet();

  if (!account) {
    return (
      <div 
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.25rem 0.65rem',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.75rem',
          fontWeight: 600,
          backgroundColor: 'var(--navy-100)',
          color: 'var(--navy-600)',
          border: '1px solid var(--navy-200)',
          whiteSpace: 'nowrap',
          flexShrink: 0
        }}
        title="Target Network: Sepolia Testnet"
      >
        <span 
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            backgroundColor: 'var(--navy-400)'
          }}
        />
        <span>Sepolia (11155111)</span>
      </div>
    );
  }

  if (!isSepolia) {
    return (
      <button
        onClick={switchNetwork}
        className="btn btn-sm"
        style={{
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#b91c1c',
          padding: '0.25rem 0.65rem',
          fontSize: '0.75rem',
          fontWeight: 600,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          flexShrink: 0
        }}
        title={`Connected to Chain ID ${chainId}. Click to switch to Sepolia.`}
      >
        <AlertTriangle size={13} />
        <span>Wrong Network — Switch to Sepolia</span>
      </button>
    );
  }

  return (
    <div 
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.45rem',
        padding: '0.25rem 0.75rem',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.75rem',
        fontWeight: 600,
        backgroundColor: 'var(--primary-100)',
        color: 'var(--primary-800)',
        border: '1px solid var(--primary-200)',
        whiteSpace: 'nowrap',
        flexShrink: 0
      }}
      title="Connected to Ethereum Sepolia Testnet"
    >
      <span 
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          backgroundColor: 'var(--primary-600)',
          boxShadow: '0 0 0 2px rgba(34, 197, 94, 0.3)'
        }}
      />
      <span>Sepolia</span>
    </div>
  );
};

export default NetworkBadge;
