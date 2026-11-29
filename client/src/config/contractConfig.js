/**
 * Blockchain & Smart Contract Configuration
 * Ethereum Sepolia Testnet parameters and Charity Contract ABI definition.
 * 
 * Note for Member 2 (Smart Contract Developer):
 * Once the Charity & Grant Disbursement contract is deployed to Sepolia,
 * update the CONTRACT_ADDRESS below or populate VITE_CONTRACT_ADDRESS in .env
 */

export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_CHAIN_ID_HEX = '0xaa36a7';

export const SEPOLIA_NETWORK_PARAMS = {
  chainId: SEPOLIA_CHAIN_ID_HEX,
  chainName: 'Sepolia Testnet',
  nativeCurrency: {
    name: 'Sepolia Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: ['https://rpc.sepolia.org', 'https://ethereum-sepolia.publicnode.com'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
};

// Contract Address - dynamically read from env or left empty until deployed
export const CHARITY_CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

// Status flag indicating if the contract has been deployed & configured
export const isContractConfigured = () => {
  return Boolean(
    CHARITY_CONTRACT_ADDRESS && 
    CHARITY_CONTRACT_ADDRESS.trim() !== '' && 
    CHARITY_CONTRACT_ADDRESS.startsWith('0x') && 
    CHARITY_CONTRACT_ADDRESS.length === 42
  );
};

/**
 * Standard ABI for Transparent Charity & Grant Disbursement Smart Contract
 * Ready to interact with functions:
 * - donateToCampaign(uint256 campaignId) payable
 * - getCampaign(uint256 campaignId)
 * - getDonationHistory(address donor)
 */
export const CHARITY_CONTRACT_ABI = [
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "indexed": true, "internalType": "address", "name": "donor", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "DonationReceived",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "indexed": true, "internalType": "address", "name": "ngo", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "indexed": false, "internalType": "string", "name": "milestoneDescription", "type": "string" }
    ],
    "name": "GrantDisbursed",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "campaignId", "type": "uint256" }
    ],
    "name": "donateToCampaign",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "campaignId", "type": "uint256" }
    ],
    "name": "getCampaign",
    "outputs": [
      { "internalType": "string", "name": "title", "type": "string" },
      { "internalType": "address", "name": "ngoAddress", "type": "address" },
      { "internalType": "uint256", "name": "targetAmount", "type": "uint256" },
      { "internalType": "uint256", "name": "raisedAmount", "type": "uint256" },
      { "internalType": "bool", "name": "isCompleted", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "donor", "type": "address" }
    ],
    "name": "getDonationsByDonor",
    "outputs": [
      {
        "components": [
          { "internalType": "uint256", "name": "campaignId", "type": "uint256" },
          { "internalType": "uint256", "name": "amount", "type": "uint256" },
          { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
          { "internalType": "bytes32", "name": "txHash", "type": "bytes32" }
        ],
        "internalType": "struct Charity.DonationRecord[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

export const EXPLORER_URL = 'https://sepolia.etherscan.io';

export const getExplorerTxUrl = (txHash) => `${EXPLORER_URL}/tx/${txHash}`;
export const getExplorerAddressUrl = (address) => `${EXPLORER_URL}/address/${address}`;
