const mongoose = require("mongoose");

const BeneficiarySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Beneficiary name is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: ["Community", "School", "Clinic", "Vendor/Contractor", "Individual"],
      default: "Community",
    },
    walletAddress: {
      type: String,
      required: [true, "Beneficiary wallet address is required"],
      trim: true,
    },
    region: {
      type: String,
      required: true,
    },
    contactEmail: String,
    contactPhone: String,
    isVerified: {
      type: Boolean,
      default: true,
    },
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Beneficiary", BeneficiarySchema);
