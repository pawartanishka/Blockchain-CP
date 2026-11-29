import React from 'react';
import { 
  LayoutDashboard, 
  HeartHandshake, 
  History, 
  Sparkles, 
  Wallet, 
  ShieldCheck,
  User,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { formatAddress } from '../services/walletService';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'donations', label: 'My Donations', icon: HeartHandshake },
  { id: 'history', label: 'Transaction History', icon: History },
  { id: 'campaigns', label: 'Supported Campaigns', icon: Sparkles },
  { id: 'wallet', label: 'Wallet Information', icon: Wallet },
];

const Sidebar = ({ activeTab, onSelectTab }) => {
  const { currentUser, logout, isDemoUser } = useAuth();
  const { account, balance, isSepolia } = useWallet();

  return (
    <aside 
      style={{
        width: '260px',
        backgroundColor: '#ffffff',
        borderRight: '1px solid var(--border-light)',
        padding: '1.5rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
        flexShrink: 0
      }}
    >
      {/* Donor Profile Summary */}
      <div 
        style={{
          padding: '1rem',
          backgroundColor: 'var(--navy-50)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--navy-200)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}
      >
        <div 
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-700)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '1.1rem'
          }}
        >
          {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : <User size={20} />}
        </div>
        <div style={{ overflow: 'hidden' }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--navy-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {currentUser?.name || 'Guest Donor'}
          </div>
          <div style={{ fontSize: '0.75rem', color: isDemoUser ? '#b45309' : 'var(--navy-500)', fontWeight: isDemoUser ? 600 : 400 }}>
            {isDemoUser ? 'Demo Evaluator' : (currentUser?.email || 'Connected Donor')}
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                border: 'none',
                backgroundColor: isActive ? 'var(--primary-100)' : 'transparent',
                color: isActive ? 'var(--primary-900)' : 'var(--navy-700)',
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.92rem',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all var(--transition-fast)'
              }}
            >
              <Icon size={18} color={isActive ? 'var(--primary-700)' : 'var(--navy-500)'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mini Wallet Info Card in Sidebar */}
      <div 
        style={{
          marginTop: 'auto',
          padding: '0.85rem',
          borderRadius: 'var(--radius-md)',
          backgroundColor: isSepolia ? 'var(--primary-50)' : '#fef2f2',
          border: `1px solid ${isSepolia ? 'var(--primary-200)' : '#fecaca'}`,
          fontSize: '0.8rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
          <span style={{ fontWeight: 600, color: 'var(--navy-700)' }}>MetaMask Status</span>
          <span 
            style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              backgroundColor: isSepolia ? 'var(--primary-600)' : '#dc2626' 
            }} 
          />
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--navy-600)', marginBottom: '0.2rem' }}>
          {account ? formatAddress(account) : 'Not Connected'}
        </div>
        <div style={{ fontWeight: 700, color: isSepolia ? 'var(--primary-800)' : '#991b1b' }}>
          {account ? `${balance} ETH` : 'Connect in Navbar'}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
