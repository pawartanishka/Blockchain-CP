const Grant = require("../models/Grant");
const Campaign = require("../models/Campaign");

// Default sample grants for initial review
const SEED_GRANTS = [
  {
    _id: "grant_101",
    onChainRequestId: 1,
    campaignOnChainId: 1,
    campaignTitle: "Clean Water & Borewell Initiative",
    milestoneDescription: "Site Geological Surveys & Permits",
    beneficiaryAddress: "0xB64ef7620cD6A2DfB6a926D64bd90e76d32996Aa",
    amountEth: 1.5,
    status: "Disbursed",
    proofTxHash: "0x3a8f7b2c1d0e98a76543210fedcba9876543210fedcba9876543210fedcba987",
    createdAt: "2026-11-18T10:24:00Z",
  },
  {
    _id: "grant_102",
    onChainRequestId: 2,
    campaignOnChainId: 2,
    campaignTitle: "Digital Classrooms & STEM Labs",
    milestoneDescription: "Procurement of 50 Laptops (Invoice #772)",
    beneficiaryAddress: "0x98A...11F2",
    amountEth: 5.0,
    status: "Disbursed",
    proofTxHash: "0x88c212aa54ef8902bcde1456a0987123456789abcdef0123456789abcdef0123",
    createdAt: "2026-11-12T15:45:00Z",
  },
  {
    _id: "grant_103",
    onChainRequestId: 3,
    campaignOnChainId: 1,
    campaignTitle: "Clean Water & Borewell Initiative",
    milestoneDescription: "Solar Filtration Unit & Distribution Pipes",
    beneficiaryAddress: "0xB64ef7620cD6A2DfB6a926D64bd90e76d32996Aa",
    amountEth: 2.0,
    status: "Pending",
    proofTxHash: null,
    createdAt: "2026-11-28T09:10:00Z",
  },
];

// @route   GET /api/grants
// @desc    Get all grant requests
exports.getGrants = async (req, res) => {
  try {
    let grants = [];
    try {
      grants = await Grant.find().populate("campaign beneficiary").sort({ createdAt: -1 });
    } catch (e) {}

    if (!grants || grants.length === 0) {
      grants = SEED_GRANTS;
    }

    res.json({ success: true, count: grants.length, data: grants });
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

    let grant = null;
    try {
      grant = await Grant.findById(req.params.id);
    } catch (e) {}

    if (!grant) {
      const seed = SEED_GRANTS.find(s => s._id === req.params.id || String(s.onChainRequestId) === String(req.params.id));
      if (seed) {
        seed.status = status;
        seed.reviewNotes = reviewNotes || "";
        return res.json({ success: true, message: `Grant ${status.toLowerCase()} successfully`, data: seed });
      }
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

    let grant = null;
    try {
      grant = await Grant.findById(req.params.id);
    } catch (e) {}

    if (!grant) {
      const seed = SEED_GRANTS.find(s => s._id === req.params.id || String(s.onChainRequestId) === String(req.params.id));
      if (seed) {
        seed.status = "Disbursed";
        seed.proofTxHash = proofTxHash;
        seed.disbursedAt = new Date().toISOString();
        return res.json({ success: true, message: "Grant marked as disbursed", data: seed });
      }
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
