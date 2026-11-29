const express = require("express");
const router = express.Router();
const { getTransparencyOverview, getLedger } = require("../controllers/transparencyController");

router.get("/overview", getTransparencyOverview);
router.get("/ledger", getLedger);

module.exports = router;
