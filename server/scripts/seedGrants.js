const mongoose = require("mongoose");
require("dotenv").config();
const Grant = require("../models/Grant");
const Campaign = require("../models/Campaign");
const Beneficiary = require("../models/Beneficiary");

const SEED_GRANTS = [
  {
    onChainRequestId: 1,
    campaignOnChainId: 1,
    milestoneDescription: "Site Geological Surveys & Permits",
    beneficiaryAddress: "0xB64ef7620cD6A2DfB6a926D64bd90e76d32996Aa",
    amountEth: 1.5,
    status: "Disbursed",
    proofTxHash: "0x3a8f7b2c1d0e98a76543210fedcba9876543210fedcba9876543210fedcba987",
    disbursedAt: new Date("2026-11-18T10:24:00Z"),
  },
  {
    onChainRequestId: 2,
    campaignOnChainId: 2,
    milestoneDescription: "Procurement of 50 High-Performance Laptops",
    beneficiaryAddress: "0x98A123fbc09182371b23901456123498712311F2",
    amountEth: 5.0,
    status: "Disbursed",
    proofTxHash: "0x88c212aa54ef8902bcde1456a0987123456789abcdef0123456789abcdef0123",
    disbursedAt: new Date("2026-11-12T15:45:00Z"),
  },
  {
    onChainRequestId: 3,
    campaignOnChainId: 1,
    milestoneDescription: "Solar Filtration Unit & Distribution Pipes",
    beneficiaryAddress: "0x71C283F9927918B890Cbc871928371947291498B",
    amountEth: 2.0,
    status: "Pending",
    proofTxHash: null,
  },
  {
    onChainRequestId: 4,
    campaignOnChainId: 2,
    milestoneDescription: "Broadband Setup & STEM Lab Infrastructure",
    beneficiaryAddress: "0x98A123fbc09182371b23901456123498712311F2",
    amountEth: 0.01,
    status: "Pending",
    proofTxHash: null,
  },
];

async function seedGrants() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/transparent_charity"
    );

    const beneficiary = await Beneficiary.findOne();

    for (const g of SEED_GRANTS) {
      const campaign = await Campaign.findOne({ onChainId: g.campaignOnChainId });
      await Grant.findOneAndUpdate(
        { milestoneDescription: g.milestoneDescription },
        {
          $set: {
            ...g,
            campaign: campaign ? campaign._id : null,
            beneficiary: beneficiary ? beneficiary._id : null,
          },
        },
        { upsert: true, new: true }
      );
      console.log(`Synced Grant [${g.status}]: ${g.milestoneDescription}`);
    }

    const total = await Grant.countDocuments();
    console.log(`Total Grants in MongoDB: ${total}`);
    process.exit(0);
  } catch (err) {
    console.error("Error seeding grants:", err);
    process.exit(1);
  }
}

seedGrants();
