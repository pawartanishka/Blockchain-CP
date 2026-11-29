const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema(
  {
    txHash: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    blockNumber: Number,
    eventType: {
      type: String,
      enum: ["DonationReceived", "GrantRequested", "GrantApproved", "GrantDisbursed", "CampaignCreated"],
      required: true,
    },
    campaignOnChainId: {
      type: Number,
      required: true,
    },
    fromAddress: {
      type: String,
      required: true,
    },
    toAddress: String,
    amountEth: {
      type: Number,
      default: 0,
    },
    milestoneDescription: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
    network: {
      type: String,
      default: "Sepolia (11155111)",
    },
    verifiedOnChain: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", TransactionSchema);
