const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || "transparent_charity_secure_jwt_secret_academic_2026",
    { expiresIn: "30d" }
  );
};

// @route   POST /api/auth/register
// @desc    Register a new user (Donor or NGO)
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, role, walletAddress, ngoDetails } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Please provide all required fields." });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User with this email already exists." });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || "Donor",
      walletAddress: walletAddress || null,
      ngoDetails: ngoDetails || {},
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/auth/login
// @desc    Authenticate user & get JWT token
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide an email and password." });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/auth/me
// @desc    Get current logged in user profile
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/auth/ngos
// @desc    Get all registered NGOs (for Admin dashboard)
exports.getNgos = async (req, res) => {
  try {
    let ngos = [];
    try {
      ngos = await User.find({ role: "NGO" }).select("-password").sort({ createdAt: -1 });
    } catch (e) {}

    // Fallback seed NGOs if database is fresh
    if (!ngos || ngos.length === 0) {
      ngos = [
        {
          _id: "ngo_101",
          name: "Jal Jeevan Sahyog Trust",
          email: "jaljeevan@charity.org",
          role: "NGO",
          walletAddress: "0x71C283F9927918B890Cbc871928371947291498B",
          ngoDetails: {
            organizationName: "Jal Jeevan Sahyog Trust",
            registrationNumber: "NGO-MH-2018-9921",
            website: "https://jaljeevan.org",
            isVerified: true
          },
          createdAt: "2026-10-15T00:00:00.000Z"
        },
        {
          _id: "ngo_102",
          name: "Vidya Shakti Education Foundation",
          email: "vidyashakti@charity.org",
          role: "NGO",
          walletAddress: "0x98A123fbc09182371b23901456123498712311F2",
          ngoDetails: {
            organizationName: "Vidya Shakti Education Foundation",
            registrationNumber: "NGO-MH-2019-3312",
            website: "https://vidyashakti.org",
            isVerified: true
          },
          createdAt: "2026-10-01T00:00:00.000Z"
        },
        {
          _id: "ngo_103",
          name: "Arogya Seva Mission",
          email: "arogya@charity.org",
          role: "NGO",
          walletAddress: "0x34C819287361928371625390145612349018904D",
          ngoDetails: {
            organizationName: "Arogya Seva Mission",
            registrationNumber: "NGO-DL-2020-5541",
            website: "https://arogyaseva.org",
            isVerified: true
          },
          createdAt: "2026-09-20T00:00:00.000Z"
        }
      ];
    }

    res.json({ success: true, count: ngos.length, data: ngos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   PUT /api/auth/ngos/:id/verify
// @desc    Verify or unverify NGO (Admin only)
exports.verifyNgo = async (req, res) => {
  try {
    const { isVerified } = req.body;
    let user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "NGO not found" });
    }
    if (!user.ngoDetails) {
      user.ngoDetails = {};
    }
    user.ngoDetails.isVerified = Boolean(isVerified);
    await user.save();
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

