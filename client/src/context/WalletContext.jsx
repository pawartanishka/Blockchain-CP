import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { 
  connectWallet, 
  getBrowserProvider, 
  getWalletBalance, 
  switchToSepoliaNetwork, 
  isMetaMaskInstalled 
} from '../services/walletService';
import { SEPOLIA_CHAIN_ID } from '../config/contractConfig';

const WalletContext = createContext(null);

export const WalletProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [balance, setBalance] = useState('0.0000');
  const [isSepolia, setIsSepolia] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [signer, setSigner] = useState(null);
  const hasMetaMask = isMetaMaskInstalled();

  // Reset frontend wallet state
  const disconnect = useCallback(() => {
    setAccount(null);
    setChainId(null);
    setBalance('0.0000');
    setIsSepolia(false);
    setSigner(null);
    setError(null);
    localStorage.removeItem('tc_wallet_connected');
  }, []);

  // Update account balance
  const refreshBalance = useCallback(async (addr) => {
    const targetAddr = addr || account;
    if (!targetAddr) return;
    const newBal = await getWalletBalance(targetAddr);
    setBalance(newBal);
  }, [account]);

  // Handle account change
  const handleAccountsChanged = useCallback(async (accounts) => {
    if (!accounts || accounts.length === 0) {
      disconnect();
    } else {
      const newAddr = ethers.getAddress(accounts[0]);
      setAccount(newAddr);
      setError(null);
      if (window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const newSigner = await provider.getSigner();
          setSigner(newSigner);
          const network = await provider.getNetwork();
          const currentChainId = Number(network.chainId);
          setChainId(currentChainId);
          setIsSepolia(currentChainId === SEPOLIA_CHAIN_ID);
          const bal = await getWalletBalance(newAddr);
          setBalance(bal);
        } catch (e) {
          console.error('Error handling account change:', e);
        }
      }
    }
  }, [disconnect]);

  // Handle network change
  const handleChainChanged = useCallback((chainIdHex) => {
    const newChainId = parseInt(chainIdHex, 16);
    setChainId(newChainId);
    setIsSepolia(newChainId === SEPOLIA_CHAIN_ID);
    // Reload state on chain change as recommended by MetaMask
    if (account) {
      refreshBalance(account);
    }
  }, [account, refreshBalance]);

  // Connect wallet
  const connect = async () => {
    setIsConnecting(true);
    setError(null);

    const result = await connectWallet();
    if (result.success) {
      setAccount(result.address);
      setChainId(result.chainId);
      setIsSepolia(result.isSepolia);
      setBalance(result.balance);
      try {
        const provider = getBrowserProvider();
        const userSigner = await provider.getSigner();
        setSigner(userSigner);
        localStorage.setItem('tc_wallet_connected', 'true');
      } catch (err) {
        console.error('Signer resolution failed:', err);
      }
    } else {
      setError(result.error);
    }

    setIsConnecting(false);
    return result;
  };

  // Switch to Sepolia
  const switchNetwork = async () => {
    setError(null);
    const result = await switchToSepoliaNetwork();
    if (!result.success) {
      setError(result.error);
    } else {
      setIsSepolia(true);
      setChainId(SEPOLIA_CHAIN_ID);
      if (account) {
        refreshBalance(account);
      }
    }
    return result;
  };

  // Reconnect if previously connected
  useEffect(() => {
    const checkPreviousConnection = async () => {
      if (hasMetaMask && localStorage.getItem('tc_wallet_connected') === 'true') {
        try {
          const provider = getBrowserProvider();
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts && accounts.length > 0) {
            const addr = ethers.getAddress(accounts[0]);
            const network = await provider.getNetwork();
            const currentChainId = Number(network.chainId);
            const userSigner = await provider.getSigner();
            const bal = await getWalletBalance(addr);

            setAccount(addr);
            setSigner(userSigner);
            setChainId(currentChainId);
            setIsSepolia(currentChainId === SEPOLIA_CHAIN_ID);
            setBalance(bal);
          }
        } catch (err) {
          console.warn('Auto-reconnect skipped:', err);
        }
      }
    };

    checkPreviousConnection();
  }, [hasMetaMask]);

  // Setup event listeners for MetaMask
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, [handleAccountsChanged, handleChainChanged]);

  return (
    <WalletContext.Provider
      value={{
        account,
        chainId,
        balance,
        isSepolia,
        isConnecting,
        error,
        signer,
        hasMetaMask,
        connect,
        disconnect,
        switchNetwork,
        refreshBalance,
        clearError: () => setError(null)
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
