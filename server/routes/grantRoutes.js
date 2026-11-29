const express = require("express");
const router = express.Router();
const { getGrants, submitGrant, reviewGrant, markDisbursed } = require("../controllers/grantController");
const { protect, adminOnly, ngoOnly } = require("../middleware/authMiddleware");

router.get("/", getGrants);
router.post("/", protect, ngoOnly, submitGrant);
router.put("/:id/review", protect, adminOnly, reviewGrant);
router.put("/:id/disburse", protect, adminOnly, markDisbursed);

module.exports = router;
