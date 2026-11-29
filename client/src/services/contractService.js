import { ethers } from 'ethers';
import { 
  CHARITY_CONTRACT_ADDRESS, 
  CHARITY_CONTRACT_ABI, 
  isContractConfigured,
  SEPOLIA_CHAIN_ID
} from '../config/contractConfig';
import { getBrowserProvider } from './walletService';

/**
 * Smart Contract Interaction Service (Ethers.js v6)
 * Prepares the donation and grant disbursement calls.
 * 
 * Strict academic rule:
 * If the contract address and ABI are not yet configured,
 * we never fabricate fake transactions or fake receipts.
 * Instead, we return explicit not-configured status so the UI
 * displays the exact state awaiting Member 2.
 */

export const getContractStatus = () => {
  const configured = isContractConfigured();
  return {
    isConfigured: configured,
    address: CHARITY_CONTRACT_ADDRESS || null,
    abiAvailable: Array.isArray(CHARITY_CONTRACT_ABI) && CHARITY_CONTRACT_ABI.length > 0,
    networkRequired: 'Sepolia (Chain ID 11155111)',
    message: configured 
      ? `Contract configured at ${CHARITY_CONTRACT_ADDRESS}`
      : 'Smart Contract address not configured. Frontend is ready and waiting for Member 2 deployment.'
  };
};

/**
 * Returns an instantiated Contract instance if configured
 */
export const getCharityContract = async (signerOrProvider) => {
  if (!isContractConfigured()) {
    throw new Error('Smart contract is not configured yet. Please supply a valid Sepolia contract address.');
  }
  return new ethers.Contract(CHARITY_CONTRACT_ADDRESS, CHARITY_CONTRACT_ABI, signerOrProvider);
};

/**
 * Executes a blockchain donation to the smart contract
 * @param {number|string} campaignId 
 * @param {string} amountEth 
 * @param {ethers.Signer} signer 
 */
export const executeContractDonation = async (campaignId, amountEth, signer) => {
  // Check if contract is configured
  if (!isContractConfigured()) {
    return {
      success: false,
      notConfigured: true,
      error: 'Smart Contract is not yet deployed or configured in client/src/config/contractConfig.js. Frontend integration is ready for Member 2 to supply the Sepolia contract address.'
    };
  }

  try {
    const provider = getBrowserProvider();
    const network = await provider.getNetwork();
    
    if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
      return {
        success: false,
        error: 'Please switch your MetaMask network to Ethereum Sepolia Testnet before donating.'
      };
    }

    if (!amountEth || isNaN(amountEth) || parseFloat(amountEth) <= 0) {
      return {
        success: false,
        error: 'Please enter a valid positive donation amount in ETH.'
      };
    }

    const contract = new ethers.Contract(CHARITY_CONTRACT_ADDRESS, CHARITY_CONTRACT_ABI, signer);

    // Auto-check if campaign exists on-chain; if not, create it on-chain
    try {
      const onChainCount = await contract.campaignCount();
      if (Number(onChainCount) < Number(campaignId)) {
        const signerAddress = await signer.getAddress();
        // Need to create campaigns up to campaignId so the donation succeeds
        const titles = [
          "Clean Water & Borewell Initiative for Rural Maharashtra",
          "Digital Classrooms & STEM Labs for Underprivileged Girls",
          "Emergency Mobile Pediatric Intensive Care Clinics",
          "Reforestation & Mangrove Restoration along Coastal Zones",
          "Immediate Flood Disaster Relief & Food Security Kits",
          "Zero-Hunger Community Kitchens & Warm Meal Drive"
        ];
        const targetWei = ethers.parseEther("10");

        for (let i = Number(onChainCount) + 1; i <= Number(campaignId); i++) {
          const campaignTitle = titles[i - 1] || `Transparent Charity Campaign #${i}`;
          const createTx = await contract.createCampaign(campaignTitle, signerAddress, targetWei);
          await createTx.wait(1);
        }
      }
    } catch (createErr) {
      console.warn('Could not auto-create on-chain campaign:', createErr);
    }

    const valueWei = ethers.parseEther(amountEth.toString());

    // Submit transaction to the smart contract (calls donate function)
    const tx = await contract.donate(campaignId, {
      value: valueWei
    });

    // Wait for 1 confirmation on Sepolia
    const receipt = await tx.wait(1);

    return {
      success: true,
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
      receipt
    };
  } catch (error) {
    console.error('Smart contract donation error:', error);
    if (error.code === 'ACTION_REJECTED' || error.code === 4001) {
      return {
        success: false,
        error: 'Transaction was rejected by user in MetaMask.'
      };
    }
    return {
      success: false,
      error: error.reason || error.message || 'Transaction failed on Ethereum Sepolia.'
    };
  }
};

/**
 * Approve a grant request on-chain (Admin only)
 */
export const executeApproveGrant = async (requestId, signer) => {
  if (!isContractConfigured()) {
    return { success: false, error: 'Smart contract not configured' };
  }
  try {
    const contract = new ethers.Contract(CHARITY_CONTRACT_ADDRESS, CHARITY_CONTRACT_ABI, signer);
    const tx = await contract.approveGrant(requestId);
    const receipt = await tx.wait(1);
    return { success: true, txHash: tx.hash, receipt };
  } catch (error) {
    console.error('Approve grant error:', error);
    return {
      success: false,
      error: error.reason || error.message || 'Transaction rejected'
    };
  }
};

/**
 * Disburse an approved grant request on-chain to beneficiary (Admin only)
 */
export const executeDisburseGrant = async (requestId, signer) => {
  if (!isContractConfigured()) {
    return { success: false, error: 'Smart contract not configured' };
  }
  try {
    const contract = new ethers.Contract(CHARITY_CONTRACT_ADDRESS, CHARITY_CONTRACT_ABI, signer);
    const tx = await contract.disburseGrant(requestId);
    const receipt = await tx.wait(1);
    return { success: true, txHash: tx.hash, receipt };
  } catch (error) {
    console.error('Disburse grant error:', error);
    return {
      success: false,
      error: error.reason || error.message || 'Disbursement transaction failed'
    };
  }
};

/**
 * Reject a grant request on-chain (Admin only)
 */
export const executeRejectGrant = async (requestId, signer) => {
  if (!isContractConfigured()) {
    return { success: false, error: 'Smart contract not configured' };
  }
  try {
    const contract = new ethers.Contract(CHARITY_CONTRACT_ADDRESS, CHARITY_CONTRACT_ABI, signer);
    const tx = await contract.rejectGrant(requestId);
    const receipt = await tx.wait(1);
    return { success: true, txHash: tx.hash, receipt };
  } catch (error) {
    console.error('Reject grant error:', error);
    return {
      success: false,
      error: error.reason || error.message || 'Rejection transaction failed'
    };
  }
};

