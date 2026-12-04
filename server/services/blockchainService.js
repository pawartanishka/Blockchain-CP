const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a";
const RPC_URL = process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";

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

  return [
    "function admin() view returns (address)",
    "function campaignCount() view returns (uint256)",
    "function grantRequestCount() view returns (uint256)",
    "function campaigns(uint256) view returns (uint256, string, address, uint256, uint256, uint256, bool)",
    "function grantRequests(uint256) view returns (uint256, uint256, string, address, uint256, uint8)",
    "event DonationReceived(uint256 indexed campaignId, address indexed donor, uint256 amount, uint256 timestamp)",
    "event GrantRequested(uint256 indexed requestId, uint256 indexed campaignId, address indexed beneficiary, uint256 amount, string description)",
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

// Query live on-chain statistics and real events directly from Sepolia
const getOnChainStats = async () => {
  try {
    const contract = getContract();
    const provider = getProvider();

    const [campaignCount, grantCount, balanceWei, adminAddress, latestBlock] = await Promise.all([
      contract.campaignCount().catch(() => 0n),
      contract.grantRequestCount().catch(() => 0n),
      provider.getBalance(CONTRACT_ADDRESS).catch(() => 0n),
      contract.admin().catch(() => "0xB64ef7620cD6A2DfB6a926D64bd90e76d32996Aa"),
      provider.getBlockNumber().catch(() => 0),
    ]);

    const cCount = Number(campaignCount);
    const gCount = Number(grantCount);

    // Fetch real on-chain campaigns
    const onChainCampaigns = [];
    for (let i = 1; i <= cCount; i++) {
      try {
        const c = await contract.campaigns(i);
        onChainCampaigns.push({
          campaignId: Number(c.id || c[0]),
          title: c.title || c[1],
          ngoAddress: c.ngoAddress || c[2],
          targetEth: Number(ethers.formatEther(c.targetAmount || c[3] || 0n)),
          donatedEth: Number(ethers.formatEther(c.raisedAmount || c[4] || 0n)),
          remainingEth: Number(ethers.formatEther(c.balance || c[5] || 0n)),
          disbursedEth: Number(
            ethers.formatEther((c.raisedAmount || c[4] || 0n) - (c.balance || c[5] || 0n))
          ),
          isActive: Boolean(c.isActive ?? c[6]),
        });
      } catch (e) {}
    }

    // Fetch real on-chain grant requests
    const STATUS_MAP = ["Pending", "Approved", "Rejected", "Disbursed"];
    const onChainGrants = [];
    for (let i = 1; i <= gCount; i++) {
      try {
        const g = await contract.grantRequests(i);
        onChainGrants.push({
          _id: `onchain_grant_${i}`,
          onChainRequestId: Number(g.id || g[0]),
          campaignOnChainId: Number(g.campaignId || g[1]),
          milestoneDescription: g.milestoneDescription || g[2],
          beneficiaryAddress: g.beneficiary || g[3],
          amountEth: Number(ethers.formatEther(g.amount || g[4] || 0n)),
          status: STATUS_MAP[Number(g.status ?? g[5])] || "Pending",
          proofTxHash: null,
        });
      } catch (e) {}
    }

    // Fetch real DonationReceived and GrantDisbursed events from Sepolia
    let donationEvents = [];
    let disbursementEvents = [];
    if (latestBlock > 0) {
      const fromBlock = Math.max(0, latestBlock - 20000);
      const [dLogs, gLogs] = await Promise.all([
        contract.queryFilter("DonationReceived", fromBlock, latestBlock).catch(() => []),
        contract.queryFilter("GrantDisbursed", fromBlock, latestBlock).catch(() => []),
      ]);

      const titleMap = {};
      onChainCampaigns.forEach((c) => {
        titleMap[c.campaignId] = c.title;
      });

      donationEvents = dLogs.map((ev, idx) => {
        const cId = Number(ev.args.campaignId);
        const ts = ev.args.timestamp ? new Date(Number(ev.args.timestamp) * 1000).toISOString() : new Date().toISOString();
        return {
          id: `sep-don-${idx}-${ev.transactionHash.slice(0, 8)}`,
          campaignId: cId,
          campaign: titleMap[cId] || `Campaign #${cId}`,
          donorAddress: ev.args.donor,
          amountEth: Number(ethers.formatEther(ev.args.amount)),
          txHash: ev.transactionHash,
          blockNumber: ev.blockNumber,
          timestamp: ts,
          status: "Confirmed",
        };
      }).reverse();

      disbursementEvents = gLogs.map((ev, idx) => {
        const cId = Number(ev.args.campaignId);
        return {
          id: `sep-disb-${idx}-${ev.transactionHash.slice(0, 8)}`,
          requestId: Number(ev.args.requestId),
          campaignId: cId,
          campaign: titleMap[cId] || `Campaign #${cId}`,
          ngo: ev.args.beneficiary,
          disbursedEth: Number(ethers.formatEther(ev.args.amount)),
          milestone: `On-Chain Grant Request #${Number(ev.args.requestId)}`,
          txHash: ev.transactionHash,
          blockNumber: ev.blockNumber,
          timestamp: new Date().toISOString(),
          status: "Verified On-Chain",
        };
      }).reverse();
    }

    return {
      contractAddress: CONTRACT_ADDRESS,
      network: "Ethereum Sepolia (11155111)",
      adminAddress,
      totalCampaignsOnChain: cCount,
      totalGrantsOnChain: gCount,
      contractVaultBalanceEth: ethers.formatEther(balanceWei),
      onChainCampaigns,
      onChainGrants,
      donationEvents,
      disbursementEvents,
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
      onChainCampaigns: [],
      onChainGrants: [],
      donationEvents: [],
      disbursementEvents: [],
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
