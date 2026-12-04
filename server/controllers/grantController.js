const Grant = require("../models/Grant");
const { getOnChainStats } = require("../services/blockchainService");

// @route   GET /api/grants
// @desc    Get all real grant requests (MongoDB + live Sepolia on-chain requests)
exports.getGrants = async (req, res) => {
  try {
    let dbGrants = [];
    try {
      dbGrants = await Grant.find().populate("campaign beneficiary").sort({ createdAt: -1 }).lean();
    } catch (e) {}

    // Also include any real on-chain grant requests not yet indexed in MongoDB
    let onChainGrants = [];
    try {
      const stats = await getOnChainStats();
      onChainGrants = stats.onChainGrants || [];
    } catch (e) {}

    const existingOnChainIds = new Set(
      dbGrants.filter((g) => g.onChainRequestId != null).map((g) => Number(g.onChainRequestId))
    );

    const merged = [
      ...dbGrants,
      ...onChainGrants.filter((og) => !existingOnChainIds.has(Number(og.onChainRequestId))),
    ];

    res.json({ success: true, count: merged.length, data: merged });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/grants
// @desc    Submit new grant request (NGO or Admin)
exports.submitGrant = async (req, res) => {
  try {
    const { campaignOnChainId, milestoneDescription, beneficiaryAddress, amountEth, onChainRequestId } = req.body;

    if (!campaignOnChainId || !milestoneDescription || !beneficiaryAddress || !amountEth) {
      return res.status(400).json({ success: false, message: "Please provide all required grant details." });
    }

    const grant = await Grant.create({
      campaignOnChainId,
      milestoneDescription,
      beneficiaryAddress,
      amountEth,
      onChainRequestId: onChainRequestId || null,
      status: "Pending",
    });

    res.status(201).json({ success: true, data: grant });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/grants/:id/review
// @desc    Approve or reject a grant request (Admin only)
exports.reviewGrant = async (req, res) => {
  try {
    const { status, reviewNotes } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be Approved or Rejected" });
    }

    const grant = await Grant.findById(req.params.id);
    if (!grant) {
      return res.status(404).json({ success: false, message: "Grant request not found" });
    }

    grant.status = status;
    grant.reviewNotes = reviewNotes || "";
    grant.reviewedBy = req.user ? req.user.id : null;
    await grant.save();

    res.json({ success: true, data: grant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/grants/:id/disburse
// @desc    Mark grant as disbursed with proof txHash
exports.markDisbursed = async (req, res) => {
  try {
    const { proofTxHash } = req.body;

    const grant = await Grant.findById(req.params.id);
    if (!grant) {
      return res.status(404).json({ success: false, message: "Grant request not found" });
    }

    grant.status = "Disbursed";
    grant.proofTxHash = proofTxHash;
    grant.disbursedAt = new Date();
    await grant.save();

    res.json({ success: true, data: grant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
