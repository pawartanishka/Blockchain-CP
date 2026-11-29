const express = require("express");
const router = express.Router();
const { getCampaigns, getCampaignById, createCampaign } = require("../controllers/campaignController");
const { protect, ngoOnly } = require("../middleware/authMiddleware");

router.get("/", getCampaigns);
router.get("/:id", getCampaignById);
router.post("/", protect, ngoOnly, createCampaign);

module.exports = router;
