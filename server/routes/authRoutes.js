const express = require("express");
const router = express.Router();
const { registerUser, loginUser, getMe, getNgos, verifyNgo } = require("../controllers/authController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);
router.get("/ngos", getNgos);
router.put("/ngos/:id/verify", protect, adminOnly, verifyNgo);

module.exports = router;
