const mongoose = require("mongoose");

const GrantSchema = new mongoose.Schema(
  {
    onChainRequestId: {
      type: Number,
      required: false,
      default: null,
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
      required: false,
    },
    campaignOnChainId: {
      type: Number,
      required: true,
    },
    milestoneDescription: {
      type: String,
      required: true,
    },
    beneficiary: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Beneficiary",
      required: false,
    },
    beneficiaryAddress: {
      type: String,
      required: true,
      trim: true,
    },
    amountEth: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Disbursed"],
      default: "Pending",
    },
    proofTxHash: {
      type: String,
      default: null,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewNotes: String,
    disbursedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Grant", GrantSchema);
