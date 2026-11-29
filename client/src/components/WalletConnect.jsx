import React, { useState, useRef, useEffect } from 'react';
import { useWallet } from '../context/WalletContext';
import { formatAddress } from '../services/walletService';
import { getExplorerAddressUrl } from '../config/contractConfig';
import { 
  Wallet, 
  ExternalLink, 
  Copy, 
  Check, 
  LogOut, 
  RefreshCw, 
  AlertCircle,
  ChevronDown
} from 'lucide-react';

const WalletConnect = () => {
  const { 
    account, 
    balance, 
    isSepolia, 
    isConnecting, 
    error, 
    connect, 
    disconnect, 
    switchNetwork, 
    refreshBalance,
    hasMetaMask,
    clearError
  } = useWallet();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopy = () => {
    if (account) {
      navigator.clipboard.writeText(account);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!hasMetaMask) {
    return (
      <a 
        href="https://metamask.io/download/" 
        target="_blank" 
        rel="noopener noreferrer"
        className="btn btn-outline-green btn-sm"
        title="MetaMask not installed"
      >
        <Wallet size={16} />
        <span>Install MetaMask</span>
      </a>
    );
  }

  if (!account) {
    return (
      <div style={{ position: 'relative' }}>
        <button
          onClick={connect}
          disabled={isConnecting}
          className="btn btn-primary btn-sm"
          style={{ minWidth: '140px' }}
        >
          {isConnecting ? (
            <>
              <RefreshCw size={15} className="animate-spin" />
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <Wallet size={16} />
              <span>Connect Wallet</span>
            </>
          )}
        </button>

        {error && (
          <div 
            style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '0.5rem',
              width: '280px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem',
              color: '#991b1b',
              fontSize: '0.8rem',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 100
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
              <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <AlertCircle size={14} /> Connection Error
              </span>
              <button 
                onClick={clearError}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#991b1b', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>
            <p style={{ margin: 0, fontSize: '0.78rem', color: '#7f1d1d' }}>{error}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      {/* Wallet Pill Button */}
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="btn btn-outline"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          padding: '0.35rem 0.75rem',
          backgroundColor: '#ffffff',
          borderRadius: 'var(--radius-full)',
          borderColor: isSepolia ? 'var(--primary-300)' : '#fca5a5',
          boxShadow: 'var(--shadow-xs)'
        }}
      >
        <span 
          style={{ 
            fontSize: '0.85rem', 
            fontWeight: 700, 
            color: 'var(--navy-900)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem'
          }}
        >
          {balance} <span style={{ fontSize: '0.75rem', color: 'var(--primary-700)' }}>ETH</span>
        </span>
        <span 
          style={{
            height: '14px',
            width: '1px',
            backgroundColor: 'var(--navy-200)'
          }}
        />
        <span 
          style={{ 
            fontSize: '0.82rem', 
            fontFamily: 'var(--font-mono)',
            backgroundColor: isSepolia ? 'var(--primary-50)' : '#fee2e2',
            color: isSepolia ? 'var(--primary-900)' : '#991b1b',
            padding: '0.15rem 0.45rem',
            borderRadius: 'var(--radius-sm)',
            fontWeight: 600
          }}
        >
          {formatAddress(account)}
        </span>
        <ChevronDown size={14} style={{ color: 'var(--navy-400)' }} />
      </button>

      {/* Dropdown Menu */}
      {dropdownOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: '290px',
            backgroundColor: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-xl)',
            padding: '1rem',
            zIndex: 1000
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--navy-500)', fontWeight: 700 }}>
              Connected Wallet
            </span>
            <span 
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: isSepolia ? 'var(--primary-700)' : '#dc2626',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}
            >
              <span 
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: isSepolia ? 'var(--primary-600)' : '#dc2626'
                }}
              />
              {isSepolia ? 'Sepolia Testnet' : 'Unsupported Net'}
            </span>
          </div>

          {/* Account Address Box */}
          <div 
            style={{
              backgroundColor: 'var(--navy-50)',
              border: '1px solid var(--navy-200)',
              borderRadius: 'var(--radius-md)',
              padding: '0.65rem 0.75rem',
              marginBottom: '0.75rem'
            }}
          >
            <div style={{ fontSize: '0.75rem', color: 'var(--navy-500)', marginBottom: '0.2rem' }}>
              Address
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                {formatAddress(account)}
              </span>
              <button
                onClick={handleCopy}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: copied ? 'var(--primary-600)' : 'var(--navy-500)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                  fontSize: '0.75rem',
                  padding: '0.2rem'
                }}
                title="Copy Address"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Balance Row */}
          <div 
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.5rem 0',
              borderBottom: '1px solid var(--border-light)',
              marginBottom: '0.75rem'
            }}
          >
            <span style={{ fontSize: '0.85rem', color: 'var(--navy-600)' }}>Balance</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                {balance} ETH
              </span>
              <button
                onClick={() => refreshBalance(account)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy-400)', padding: 0 }}
                title="Refresh balance"
              >
                <RefreshCw size={13} />
              </button>
            </div>
          </div>

          {/* Network Action If Needed */}
          {!isSepolia && (
            <button
              onClick={switchNetwork}
              className="btn btn-sm"
              style={{
                width: '100%',
                marginBottom: '0.75rem',
                backgroundColor: '#fef2f2',
                border: '1px solid #fca5a5',
                color: '#b91c1c'
              }}
            >
              Switch to Sepolia Network
            </button>
          )}

          {/* Explorer Link */}
          <a
            href={getExplorerAddressUrl(account)}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.8rem',
              color: 'var(--navy-600)',
              padding: '0.4rem 0',
              marginBottom: '0.5rem'
            }}
          >
            <span>View on Sepolia Etherscan</span>
            <ExternalLink size={13} />
          </a>

          {/* Disconnect Button */}
          <button
            onClick={() => {
              disconnect();
              setDropdownOpen(false);
            }}
            className="btn btn-sm btn-outline"
            style={{
              width: '100%',
              justifyContent: 'center',
              color: '#dc2626',
              borderColor: '#fee2e2',
              backgroundColor: '#fff5f5'
            }}
          >
            <LogOut size={14} />
            <span>Disconnect Wallet</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default WalletConnect;
