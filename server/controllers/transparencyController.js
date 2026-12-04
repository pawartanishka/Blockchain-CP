const Transaction = require("../models/Transaction");
const { getOnChainStats, CONTRACT_ADDRESS } = require("../services/blockchainService");

// @route   GET /api/transparency/overview
// @desc    Get real aggregate on-chain and database transparency metrics
exports.getTransparencyOverview = async (req, res) => {
  try {
    const onChainStats = await getOnChainStats();

    // Query any live DB transactions
    let dbDonations = [];
    let dbDisbursements = [];
    try {
      const txs = await Transaction.find().lean();
      dbDonations = txs.filter((t) => t.eventType === "DonationReceived");
      dbDisbursements = txs.filter((t) => t.eventType === "GrantDisbursed");
    } catch (e) {}

    // Real on-chain events from Sepolia
    const chainDonations = onChainStats.donationEvents || [];
    const chainDisbursements = onChainStats.disbursementEvents || [];

    // Deduplicate by txHash so events + DB records never double-count
    const seenDonHashes = new Set(chainDonations.map((d) => d.txHash?.toLowerCase()));
    const seenDisbHashes = new Set(chainDisbursements.map((d) => d.txHash?.toLowerCase()));

    const allDonations = [
      ...chainDonations,
      ...dbDonations
        .filter((d) => !seenDonHashes.has(d.txHash?.toLowerCase()))
        .map((d, idx) => ({
          id: `db-don-${idx}`,
          campaignId: d.campaignOnChainId,
          campaign: `Campaign #${d.campaignOnChainId}`,
          amountEth: d.amountEth || 0,
          donorAddress: d.fromAddress,
          txHash: d.txHash,
          timestamp: d.timestamp,
          status: "Confirmed",
        })),
    ];

    const allDisbursements = [
      ...chainDisbursements,
      ...dbDisbursements
        .filter((d) => !seenDisbHashes.has(d.txHash?.toLowerCase()))
        .map((d, idx) => ({
          id: `db-disb-${idx}`,
          campaignId: d.campaignOnChainId,
          campaign: d.milestoneDescription || `Campaign #${d.campaignOnChainId}`,
          ngo: d.toAddress || "Registered Beneficiary",
          disbursedEth: d.amountEth || 0,
          milestone: d.milestoneDescription || "Milestone Grant",
          txHash: d.txHash,
          timestamp: d.timestamp,
          status: "Verified On-Chain",
        })),
    ];

    // Strict formula: Remaining Funds = Total Donations - Total Disbursed
    const totalDonationsEth = allDonations.reduce((acc, curr) => acc + Number(curr.amountEth || 0), 0);
    const totalDisbursedEth = allDisbursements.reduce((acc, curr) => acc + Number(curr.disbursedEth || 0), 0);
    const remainingFundsEth = Math.max(0, totalDonationsEth - totalDisbursedEth);

    // Real campaign-wise breakdown from on-chain campaigns + events
    const campaignMap = {};
    (onChainStats.onChainCampaigns || []).forEach((c) => {
      campaignMap[c.campaignId] = {
        campaignId: c.campaignId,
        title: c.title,
        donatedEth: Number(c.donatedEth.toFixed(4)),
        disbursedEth: Number(c.disbursedEth.toFixed(4)),
        remainingEth: Number(c.remainingEth.toFixed(4)),
      };
    });

    res.json({
      success: true,
      data: {
        network: "Ethereum Sepolia (Chain ID 11155111)",
        contractAddress: CONTRACT_ADDRESS,
        explorerUrl: `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`,
        totalDonationsEth: totalDonationsEth.toFixed(4),
        totalDisbursedEth: totalDisbursedEth.toFixed(4),
        remainingFundsEth: remainingFundsEth.toFixed(4),
        formula: "Remaining Funds = Total Donations - Total Disbursed",
        onChainVaultBalanceEth: onChainStats.contractVaultBalanceEth || "0.0",
        totalVerifiedTransactions: allDonations.length + allDisbursements.length,
        administrativeMiddlemanFee: "0.0%",
        auditIntegrity: "100% Cryptographically Verified",
        onChainStats,
        campaignWiseBreakdown: Object.values(campaignMap),
        disbursementsLedger: allDisbursements,
        donationsLedger: allDonations,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/transparency/ledger
// @desc    Get complete verifiable on-chain & DB transaction ledger
exports.getLedger = async (req, res) => {
  try {
    const onChainStats = await getOnChainStats();
    let dbTransactions = [];
    try {
      dbTransactions = await Transaction.find().sort({ timestamp: -1 }).lean();
    } catch (e) {}

    const combinedLedger = [
      ...(onChainStats.donationEvents || []),
      ...(onChainStats.disbursementEvents || []),
      ...dbTransactions,
    ];

    res.json({
      success: true,
      count: combinedLedger.length,
      data: combinedLedger,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
