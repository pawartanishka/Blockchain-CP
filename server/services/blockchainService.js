const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a";
const RPC_URL = process.env.SEPOLIA_RPC_URL || "https://1rpc.io/sepolia";

let contractInstance = null;
let providerInstance = null;

// Load ABI
const getContractABI = () => {
  try {
    const abiPath = path.join(__dirname, "../../contracts/CharityDonation.abi.json");
    if (fs.existsSync(abiPath)) {
      return JSON.parse(fs.readFileSync(abiPath, "utf8"));
    }
  } catch (e) {
    console.warn("[Blockchain Service] Could not load local ABI file, using fallback minimal ABI");
  }

  // Fallback ABI
  return [
    "function admin() view returns (address)",
    "function campaignCount() view returns (uint256)",
    "function grantRequestCount() view returns (uint256)",
    "function getCampaign(uint256) view returns (uint256, string, address, uint256, uint256, uint256, bool)",
    "event DonationReceived(uint256 indexed campaignId, address indexed donor, uint256 amount, uint256 timestamp)",
    "event GrantDisbursed(uint256 indexed requestId, uint256 indexed campaignId, address indexed beneficiary, uint256 amount)"
  ];
};

const getProvider = () => {
  if (!providerInstance) {
    providerInstance = new ethers.JsonRpcProvider(RPC_URL);
  }
  return providerInstance;
};

const getContract = () => {
  if (!contractInstance) {
    const provider = getProvider();
    const abi = getContractABI();
    contractInstance = new ethers.Contract(CONTRACT_ADDRESS, abi, provider);
  }
  return contractInstance;
};

// Query on-chain statistics directly from Sepolia
const getOnChainStats = async () => {
  try {
    const contract = getContract();
    const provider = getProvider();

    const [campaignCount, grantCount, balanceWei, adminAddress] = await Promise.all([
      contract.campaignCount().catch(() => 0n),
      contract.grantRequestCount().catch(() => 0n),
      provider.getBalance(CONTRACT_ADDRESS).catch(() => 0n),
      contract.admin().catch(() => "0xB64ef7620cD6A2DfB6a926D64bd90e76d32996Aa"),
    ]);

    return {
      contractAddress: CONTRACT_ADDRESS,
      network: "Ethereum Sepolia (11155111)",
      adminAddress,
      totalCampaignsOnChain: Number(campaignCount),
      totalGrantsOnChain: Number(grantCount),
      contractVaultBalanceEth: ethers.formatEther(balanceWei),
      isOnline: true,
    };
  } catch (err) {
    console.warn("[Blockchain Service] Error querying live contract:", err.message);
    return {
      contractAddress: CONTRACT_ADDRESS,
      network: "Ethereum Sepolia (11155111)",
      adminAddress: "0xB64ef7620cD6A2DfB6a926D64bd90e76d32996Aa",
      totalCampaignsOnChain: 0,
      totalGrantsOnChain: 0,
      contractVaultBalanceEth: "0.0",
      isOnline: false,
      error: err.message,
    };
  }
};

module.exports = {
  getContract,
  getProvider,
  getOnChainStats,
  CONTRACT_ADDRESS,
};
