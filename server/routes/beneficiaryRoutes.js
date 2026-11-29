const express = require("express");
const router = express.Router();
const { getBeneficiaries, getBeneficiaryById, createBeneficiary } = require("../controllers/beneficiaryController");
const { protect, ngoOnly } = require("../middleware/authMiddleware");

router.get("/", getBeneficiaries);
router.get("/:id", getBeneficiaryById);
router.post("/", protect, ngoOnly, createBeneficiary);

module.exports = router;
