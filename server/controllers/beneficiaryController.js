const Beneficiary = require("../models/Beneficiary");

// Default initial beneficiaries for testing and demonstration
const SEED_BENEFICIARIES = [
  {
    _id: "ben_101",
    name: "Vidarbha Rural Water Workers Cooperative",
    category: "Vendor/Contractor",
    walletAddress: "0xB64ef7620cD6A2DfB6a926D64bd90e76d32996Aa",
    region: "Vidarbha, Maharashtra",
    contactEmail: "water.vidarbha@coop.org",
    contactPhone: "+91 98231 44102",
    isVerified: true,
    notes: "Contractor for borewell drilling & solar purification maintenance."
  },
  {
    _id: "ben_102",
    name: "Shanti High School Lab Committee",
    category: "School",
    walletAddress: "0x98A123fbc09182371b23901456123498712311F2",
    region: "Satara, Maharashtra",
    contactEmail: "principal@shantischool.edu",
    contactPhone: "+91 94220 18820",
    isVerified: true,
    notes: "Beneficiary institution receiving 50 laptops and robotic STEM kits."
  },
  {
    _id: "ben_103",
    name: "Arogya Mobile Van Conversion Specialists",
    category: "Vendor/Contractor",
    walletAddress: "0x34C819287361928371625390145612349018904D",
    region: "Nashik, Maharashtra",
    contactEmail: "contact@arogyavans.in",
    contactPhone: "+91 98211 99011",
    isVerified: true,
    notes: "Certified medical vehicle chassis conversion contractor."
  }
];

// @route   GET /api/beneficiaries
// @desc    Get all beneficiaries (sensitive data stored off-chain)
exports.getBeneficiaries = async (req, res) => {
  try {
    let list = [];
    try {
      list = await Beneficiary.find().sort({ createdAt: -1 });
    } catch (e) {}

    if (!list || list.length === 0) {
      list = SEED_BENEFICIARIES;
    }

    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/beneficiaries/:id
// @desc    Get single beneficiary
exports.getBeneficiaryById = async (req, res) => {
  try {
    let ben = null;
    try {
      ben = await Beneficiary.findById(req.params.id);
    } catch (e) {}

    if (!ben) {
      ben = SEED_BENEFICIARIES.find(b => b._id === req.params.id);
    }

    if (!ben) {
      return res.status(404).json({ success: false, message: "Beneficiary not found" });
    }

    res.json({ success: true, data: ben });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/beneficiaries
// @desc    Register a verified beneficiary / vendor off-chain
exports.createBeneficiary = async (req, res) => {
  try {
    const { name, category, walletAddress, region, contactEmail, contactPhone, notes } = req.body;

    if (!name || !walletAddress || !region) {
      return res.status(400).json({ success: false, message: "Name, wallet address, and region are required." });
    }

    const beneficiary = await Beneficiary.create({
      name,
      category: category || "Community",
      walletAddress,
      region,
      contactEmail,
      contactPhone,
      notes,
      isVerified: true
    });

    res.status(201).json({ success: true, data: beneficiary });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
