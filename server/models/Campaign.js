const mongoose = require("mongoose");

const MilestoneSchema = new mongoose.Schema({
  name: { type: String, required: true },
  amountEth: { type: Number, required: true },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Completed"],
    default: "Pending",
  },
  proofTx: { type: String, default: null },
});

const CampaignSchema = new mongoose.Schema(
  {
    onChainId: {
      type: Number,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: [true, "Campaign title is required"],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["Clean Water", "Education", "Healthcare", "Environment", "Disaster Relief", "Hunger", "General"],
    },
    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    ngoName: {
      type: String,
      required: true,
    },
    ngoAddress: {
      type: String,
      required: true,
      trim: true,
    },
    ngoVerified: {
      type: Boolean,
      default: true,
    },
    beneficiaryRegion: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      default: "https://images.unsplash.com/photo-1541252260730-0412e8e2108e?auto=format&fit=crop&w=1200&q=80",
    },
    description: {
      type: String,
      required: true,
    },
    fullDescription: {
      type: String,
      required: true,
    },
    targetAmountEth: {
      type: Number,
      required: true,
    },
    collectedAmountEth: {
      type: Number,
      default: 0,
    },
    donorCount: {
      type: Number,
      default: 0,
    },
    deadline: {
      type: String,
      default: "2026-12-31",
    },
    status: {
      type: String,
      enum: ["Active", "Completed", "Paused"],
      default: "Active",
    },
    milestones: [MilestoneSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Campaign", CampaignSchema);
