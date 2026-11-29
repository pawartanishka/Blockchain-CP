const Campaign = require("../models/Campaign");

// Default initial campaigns to seed or serve if database is fresh
const SEED_CAMPAIGNS = [
  {
    onChainId: 1,
    title: "Clean Water & Borewell Initiative for Rural Maharashtra",
    category: "Clean Water",
    ngoName: "Jal Jeevan Sahyog Trust",
    ngoAddress: "0x71C...498B",
    ngoVerified: true,
    beneficiaryRegion: "Vidarbha, India",
    image: "https://images.unsplash.com/photo-1541252260730-0412e8e2108e?auto=format&fit=crop&w=1200&q=80",
    description: "Constructing solar-powered clean water filtration plants and deep borewells across 12 drought-affected villages.",
    fullDescription: "Over 8,500 villagers in remote parts of rural Maharashtra travel more than 4 kilometers daily to access untreated well water. This campaign directly funds solar purification wells.",
    targetAmountEth: 8.5,
    collectedAmountEth: 6.2,
    donorCount: 42,
    deadline: "2026-12-31",
    status: "Active",
    milestones: [
      { name: "Site Geological Surveys & Permissions", amountEth: 1.5, status: "Completed", proofTx: "0x3a8f...91c4" },
      { name: "Borewell Drilling & Casing Installation", amountEth: 3.5, status: "Completed", proofTx: "0x5d21...e41b" },
      { name: "Solar Filtration Unit & Distribution Pipes", amountEth: 3.5, status: "In Progress", proofTx: null }
    ]
  },
  {
    onChainId: 2,
    title: "Digital Classrooms & STEM Labs for Underprivileged Girls",
    category: "Education",
    ngoName: "Vidya Shakti Education Foundation",
    ngoAddress: "0x98A...11F2",
    ngoVerified: true,
    beneficiaryRegion: "Pune & Satara Districts",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80",
    description: "Equipping 5 high schools with modern computer labs, internet connectivity, and coding robotics kits for 1,200 young female students.",
    fullDescription: "Bridging the digital divide in marginalized secondary schools by funding 50 refurbished laptops and fiber connectivity.",
    targetAmountEth: 12.0,
    collectedAmountEth: 9.8,
    donorCount: 68,
    deadline: "2027-01-15",
    status: "Active",
    milestones: [
      { name: "Procurement of 50 High-Performance Laptops", amountEth: 5.0, status: "Completed", proofTx: "0x88c2...12aa" },
      { name: "Broadband Setup & Lab Infrastructure", amountEth: 3.0, status: "Completed", proofTx: "0x11b9...ff32" },
      { name: "Trainer Stipends & Curriculum Materials", amountEth: 4.0, status: "In Progress", proofTx: null }
    ]
  },
  {
    onChainId: 3,
    title: "Emergency Mobile Pediatric Intensive Care Clinics",
    category: "Healthcare",
    ngoName: "Arogya Seva Mission",
    ngoAddress: "0x34C...904D",
    ngoVerified: true,
    beneficiaryRegion: "High-Altitude Tribal Belts",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80",
    description: "Deploying two fully-equipped mobile medical vans with oxygen concentrators, vaccines, and neonatal emergency care units.",
    fullDescription: "In tribal hill belts where hospitals are hours away, timely emergency pediatric intervention saves countless infant lives.",
    targetAmountEth: 18.0,
    collectedAmountEth: 14.5,
    donorCount: 114,
    deadline: "2026-12-25",
    status: "Active",
    milestones: [
      { name: "Chassis Acquisition & Ambulance Conversion", amountEth: 8.0, status: "Completed", proofTx: "0x99e0...77fa" },
      { name: "Medical Equipment & Ventilator Fitment", amountEth: 6.0, status: "Completed", proofTx: "0x44d1...89ac" },
      { name: "Initial Medical Supplies & Crew Operational Fund", amountEth: 4.0, status: "In Progress", proofTx: null }
    ]
  }
];

// @route   GET /api/campaigns
// @desc    Get all campaigns (with filtering by category and search)
exports.getCampaigns = async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};

    if (category && category !== "All") {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { ngoName: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    let campaigns = [];
    try {
      campaigns = await Campaign.find(query).sort({ createdAt: -1 });
    } catch (e) {
      // Fallback if MongoDB is offline
    }

    if (!campaigns || campaigns.length === 0) {
      campaigns = SEED_CAMPAIGNS.filter((c) => {
        const matchesCategory = !category || category === "All" || c.category.toLowerCase() === category.toLowerCase();
        const matchesSearch = !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.ngoName.toLowerCase().includes(search.toLowerCase());
        return matchesCategory && matchesSearch;
      });
    }

    res.json({ success: true, count: campaigns.length, data: campaigns });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/campaigns/:id
// @desc    Get single campaign by ID (on-chain ID or MongoDB ID)
exports.getCampaignById = async (req, res) => {
  try {
    const id = req.params.id;
    let campaign = null;

    try {
      if (id.match(/^[0-9a-fA-F]{24}$/)) {
        campaign = await Campaign.findById(id);
      }
      if (!campaign && !isNaN(id)) {
        campaign = await Campaign.findOne({ onChainId: Number(id) });
      }
    } catch (e) {}

    if (!campaign && !isNaN(id)) {
      campaign = SEED_CAMPAIGNS.find((c) => c.onChainId === Number(id));
    }

    if (!campaign) {
      return res.status(404).json({ success: false, message: "Campaign not found" });
    }

    res.json({ success: true, data: campaign });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/campaigns
// @desc    Create new campaign (NGO / Admin)
exports.createCampaign = async (req, res) => {
  try {
    const { onChainId, title, category, ngoName, ngoAddress, beneficiaryRegion, description, fullDescription, targetAmountEth, milestones } = req.body;

    const campaign = await Campaign.create({
      onChainId,
      title,
      category,
      ngo: req.user ? req.user.id : null,
      ngoName,
      ngoAddress,
      beneficiaryRegion,
      description,
      fullDescription,
      targetAmountEth,
      milestones: milestones || [],
    });

    res.status(201).json({ success: true, data: campaign });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
