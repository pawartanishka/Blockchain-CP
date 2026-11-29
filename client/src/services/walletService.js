import { ethers } from 'ethers';
import { SEPOLIA_CHAIN_ID, SEPOLIA_CHAIN_ID_HEX, SEPOLIA_NETWORK_PARAMS } from '../config/contractConfig';

/**
 * MetaMask & Web3 Wallet Service using Ethers.js v6
 * Handles wallet connection, account changes, chain switching to Sepolia, balance querying.
 */

export const isMetaMaskInstalled = () => {
  return typeof window !== 'undefined' && Boolean(window.ethereum && window.ethereum.isMetaMask);
};

export const getBrowserProvider = () => {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed. Please install MetaMask to interact with this platform.');
  }
  return new ethers.BrowserProvider(window.ethereum);
};

export const connectWallet = async () => {
  if (!isMetaMaskInstalled()) {
    return {
      success: false,
      error: 'MetaMask is not detected. Please install the MetaMask extension from https://metamask.io/'
    };
  }

  try {
    const provider = getBrowserProvider();
    // Request accounts
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    
    if (!accounts || accounts.length === 0) {
      return { success: false, error: 'No Ethereum accounts returned.' };
    }

    const address = ethers.getAddress(accounts[0]);
    const network = await provider.getNetwork();
    const chainId = Number(network.chainId);
    const balanceWei = await provider.getBalance(address);
    const balance = parseFloat(ethers.formatEther(balanceWei)).toFixed(4);

    const isSepolia = chainId === SEPOLIA_CHAIN_ID;

    return {
      success: true,
      address,
      chainId,
      isSepolia,
      balance
    };
  } catch (error) {
    console.error('Wallet connection error:', error);
    if (error.code === 4001) {
      return { success: false, error: 'Connection request was rejected in MetaMask.' };
    }
    return { success: false, error: error.message || 'Failed to connect MetaMask.' };
  }
};

export const getWalletBalance = async (address) => {
  try {
    if (!isMetaMaskInstalled() || !address) return '0.0000';
    const provider = getBrowserProvider();
    const balanceWei = await provider.getBalance(address);
    return parseFloat(ethers.formatEther(balanceWei)).toFixed(4);
  } catch (error) {
    console.warn('Error fetching wallet balance:', error);
    return '0.0000';
  }
};

export const switchToSepoliaNetwork = async () => {
  if (!isMetaMaskInstalled()) {
    return { success: false, error: 'MetaMask is not installed.' };
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
    });
    return { success: true };
  } catch (switchError) {
    // Error 4902 indicates that the chain has not been added to MetaMask
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [SEPOLIA_NETWORK_PARAMS],
        });
        return { success: true };
      } catch (addError) {
        return {
          success: false,
          error: addError.message || 'Failed to add Sepolia network to MetaMask.'
        };
      }
    }
    return {
      success: false,
      error: switchError.message || 'Failed to switch network to Sepolia.'
    };
  }
};

export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
};
