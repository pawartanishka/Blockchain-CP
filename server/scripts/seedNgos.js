const mongoose = require("mongoose");
require("dotenv").config();
const User = require("../models/User");

const PRE_REGISTERED_NGOS = [
  {
    name: "Jal Jeevan Sahyog Trust",
    email: "jaljeevan@charity.org",
    password: "NgoPassword@2026",
    role: "NGO",
    walletAddress: "0x71C283F9927918B890Cbc871928371947291498B",
    ngoDetails: {
      organizationName: "Jal Jeevan Sahyog Trust",
      registrationNumber: "NGO-MH-2018-9921",
      website: "https://jaljeevan.org",
      sector: "Clean Water & Sanitation",
      image: "https://images.unsplash.com/photo-1538300342682-cf57afb97285?auto=format&fit=crop&w=800&q=80",
      isVerified: true,
    },
  },
  {
    name: "Vidya Shakti Education Foundation",
    email: "vidyashakti@charity.org",
    password: "NgoPassword@2026",
    role: "NGO",
    walletAddress: "0x98A123fbc09182371b23901456123498712311F2",
    ngoDetails: {
      organizationName: "Vidya Shakti Education Foundation",
      registrationNumber: "NGO-MH-2019-3312",
      website: "https://vidyashakti.org",
      sector: "Education & STEM Labs",
      image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80",
      isVerified: true,
    },
  },
  {
    name: "Arogya Seva Mission",
    email: "arogya@charity.org",
    password: "NgoPassword@2026",
    role: "NGO",
    walletAddress: "0x34C819287361928371625390145612349018904D",
    ngoDetails: {
      organizationName: "Arogya Seva Mission",
      registrationNumber: "NGO-DL-2020-5541",
      website: "https://arogyaseva.org",
      sector: "Rural Healthcare",
      image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80",
      isVerified: true,
    },
  },
  {
    name: "Prakriti Samrakshan Society",
    email: "prakriti@charity.org",
    password: "NgoPassword@2026",
    role: "NGO",
    walletAddress: "0x52E91048723619283746501928374650192834A1",
    ngoDetails: {
      organizationName: "Prakriti Samrakshan Society",
      registrationNumber: "NGO-KL-2021-7784",
      website: "https://prakritisamrakshan.org",
      sector: "Environment & Reforestation",
      image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
      isVerified: true,
    },
  },
  {
    name: "National Disaster Response Aid",
    email: "ndraid@charity.org",
    password: "NgoPassword@2026",
    role: "NGO",
    walletAddress: "0x67F12093847561029384756102938475610293B8",
    ngoDetails: {
      organizationName: "National Disaster Response Aid",
      registrationNumber: "NGO-IN-2017-1029",
      website: "https://ndraid.org",
      sector: "Emergency Disaster Relief",
      image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80",
      isVerified: false,
    },
  },
];

async function seedNgos() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/transparent_charity"
    );

    await User.deleteMany({
      email: { $regex: /^(audit_.*|testngo)@charity\.org$/i },
    });

    for (const ngo of PRE_REGISTERED_NGOS) {
      const existing = await User.findOne({ email: ngo.email });
      if (!existing) {
        await User.create(ngo);
        console.log(`Created NGO: ${ngo.name} (${ngo.email})`);
      } else {
        existing.name = ngo.name;
        existing.role = "NGO";
        existing.walletAddress = ngo.walletAddress;
        existing.ngoDetails = ngo.ngoDetails;
        await existing.save();
        console.log(`Updated NGO: ${ngo.name} (${ngo.email})`);
      }
    }

    const total = await User.countDocuments({ role: "NGO" });
    console.log(`Total NGOs in MongoDB: ${total}`);
    process.exit(0);
  } catch (err) {
    console.error("Error seeding NGOs:", err);
    process.exit(1);
  }
}

seedNgos();
