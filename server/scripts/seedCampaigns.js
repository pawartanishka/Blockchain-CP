const mongoose = require("mongoose");
require("dotenv").config();
const Campaign = require("../models/Campaign");

const SEED_CAMPAIGNS = [
  {
    onChainId: 1,
    title: "Clean Water & Borewell Initiative for Rural Maharashtra",
    category: "Clean Water",
    ngoName: "Jal Jeevan Sahyog Trust",
    ngoAddress: "0x71C283F9927918B890Cbc871928371947291498B",
    ngoVerified: true,
    beneficiaryRegion: "Vidarbha, India",
    image: "https://images.unsplash.com/photo-1538300342682-cf57afb97285?auto=format&fit=crop&w=1200&q=80",
    description: "Constructing solar-powered clean water filtration plants and deep borewells across 12 drought-affected villages to eliminate waterborne illness.",
    fullDescription: "Over 8,500 villagers in remote parts of rural Maharashtra travel more than 4 kilometers daily to access untreated well water. This campaign directly funds the installation of solar-powered purification wells, pipeline networks, and sustainable community maintenance workshops.",
    targetAmountEth: 8.5,
    collectedAmountEth: 6.2,
    donorCount: 42,
    deadline: "2026-12-31",
    status: "Active",
    milestones: [
      { name: "Site Geological Surveys & Permissions", amountEth: 1.5, status: "Completed", proofTx: "0x3a8f...91c4" },
      { name: "Borewell Drilling & Casing Installation", amountEth: 3.5, status: "Completed", proofTx: "0x5d21...e41b" },
      { name: "Solar Filtration Unit & Distribution Pipes", amountEth: 3.5, status: "In Progress", proofTx: null }
    ]
  },
  {
    onChainId: 2,
    title: "Digital Classrooms & STEM Labs for Underprivileged Girls",
    category: "Education",
    ngoName: "Vidya Shakti Education Foundation",
    ngoAddress: "0x98A123fbc09182371b23901456123498712311F2",
    ngoVerified: true,
    beneficiaryRegion: "Pune & Satara Districts",
    image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80",
    description: "Equipping 5 high schools with modern computer labs, internet connectivity, and coding robotics kits for 1,200 young female students.",
    fullDescription: "Bridging the digital divide in marginalized secondary schools by funding 50 refurbished laptops, high-speed fiber connectivity, and a two-year coding curriculum.",
    targetAmountEth: 12.0,
    collectedAmountEth: 9.8,
    donorCount: 68,
    deadline: "2027-01-15",
    status: "Active",
    milestones: [
      { name: "Procurement of 50 High-Performance Laptops", amountEth: 5.0, status: "Completed", proofTx: "0x88c2...12aa" },
      { name: "Broadband Setup & Lab Infrastructure", amountEth: 3.0, status: "Completed", proofTx: "0x11b9...ff32" },
      { name: "Trainer Stipends & Curriculum Materials", amountEth: 4.0, status: "In Progress", proofTx: null }
    ]
  },
  {
    onChainId: 3,
    title: "Emergency Mobile Pediatric Intensive Care Clinics",
    category: "Healthcare",
    ngoName: "Arogya Seva Mission",
    ngoAddress: "0x34C819287361928371625390145612349018904D",
    ngoVerified: true,
    beneficiaryRegion: "High-Altitude Tribal Belts",
    image: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80",
    description: "Deploying two fully-equipped mobile medical vans with oxygen concentrators, vaccines, and neonatal emergency care units.",
    fullDescription: "In tribal hill belts where hospitals are hours away, timely emergency pediatric intervention saves countless infant lives.",
    targetAmountEth: 18.0,
    collectedAmountEth: 14.5,
    donorCount: 114,
    deadline: "2026-12-25",
    status: "Active",
    milestones: [
      { name: "Chassis Acquisition & Ambulance Conversion", amountEth: 8.0, status: "Completed", proofTx: "0x99e0...77fa" },
      { name: "Medical Equipment & Ventilator Fitment", amountEth: 6.0, status: "Completed", proofTx: "0x44d1...89ac" },
      { name: "Initial Medical Supplies & Crew Operational Fund", amountEth: 4.0, status: "In Progress", proofTx: null }
    ]
  },
  {
    onChainId: 4,
    title: "Reforestation & Mangrove Restoration along Coastal Zones",
    category: "Environment",
    ngoName: "Prakriti Samrakshan Society",
    ngoAddress: "0x52E91048723619283746501928374650192834A1",
    ngoVerified: true,
    beneficiaryRegion: "Sundarbans & Western Ghats",
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80",
    description: "Planting 40,000 native mangrove saplings to protect coastal communities from cyclone surges and store carbon.",
    fullDescription: "Mangrove forests are the primary buffer against severe storm surges and coastal erosion. By employing local fishermen during off-seasons to nurse and plant saplings, this project provides ecological regeneration and sustainable community income.",
    targetAmountEth: 6.0,
    collectedAmountEth: 2.1,
    donorCount: 23,
    deadline: "2027-02-28",
    status: "Active",
    milestones: [
      { name: "Sapling Nursery Setup & Seed Collection", amountEth: 1.5, status: "Completed", proofTx: "0x22f4...bc99" },
      { name: "Phase 1: 20,000 Saplings Planted", amountEth: 2.5, status: "In Progress", proofTx: null },
      { name: "Phase 2: Geo-Tagging & Drone Growth Audit", amountEth: 2.0, status: "Pending", proofTx: null }
    ]
  },
  {
    onChainId: 5,
    title: "Immediate Flood Disaster Relief & Food Security Kits",
    category: "Disaster Relief",
    ngoName: "National Disaster Response Aid",
    ngoAddress: "0x67F12093847561029384756102938475610293B8",
    ngoVerified: true,
    beneficiaryRegion: "North-Eastern River Basin",
    image: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80",
    description: "Providing 3,000 emergency ration packets, water purifying tablets, and temporary shelter tarpaulins to displaced families.",
    fullDescription: "Rapid response assistance for families displaced by sudden monsoon flooding. Every ETH donated is timestamped and disbursed directly into verified relief vendor accounts.",
    targetAmountEth: 10.0,
    collectedAmountEth: 8.7,
    donorCount: 92,
    deadline: "2026-12-15",
    status: "Active",
    milestones: [
      { name: "Immediate Ration Pack Procurement (1500 packs)", amountEth: 4.5, status: "Completed", proofTx: "0x77ab...3310" },
      { name: "Shelter Kits & Water Purification Tablets", amountEth: 3.5, status: "Completed", proofTx: "0x09da...7144" },
      { name: "Second Wave Medical & Sanitary Relief Packs", amountEth: 2.0, status: "In Progress", proofTx: null }
    ]
  },
  {
    onChainId: 6,
    title: "Zero-Hunger Community Kitchens & Warm Meal Drive",
    category: "Hunger",
    ngoName: "Annapurna Food Bank",
    ngoAddress: "0x15D812398471928374650192837465019283993C",
    ngoVerified: true,
    beneficiaryRegion: "Urban Slum Clusters",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
    description: "Serving 25,000 nutritious hot meals to daily wage laborers, homeless elders, and destitute families over winter.",
    fullDescription: "Combating urban hunger through centralized hygienic kitchens delivering hot meals daily.",
    targetAmountEth: 5.0,
    collectedAmountEth: 4.6,
    donorCount: 77,
    deadline: "2026-12-31",
    status: "Active",
    milestones: [
      { name: "Grain, Pulses & Oil Bulk Stocking", amountEth: 2.5, status: "Completed", proofTx: "0x55bc...6291" },
      { name: "Daily Meal Distribution (Days 1 - 30)", amountEth: 1.5, status: "Completed", proofTx: "0x33e8...5102" },
      { name: "Extended Winter Drive (Days 31 - 60)", amountEth: 1.0, status: "In Progress", proofTx: null }
    ]
  }
];

async function seedCampaigns() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/transparent_charity"
    );

    for (const c of SEED_CAMPAIGNS) {
      await Campaign.findOneAndUpdate(
        { onChainId: c.onChainId },
        { $set: c },
        { upsert: true, new: true }
      );
      console.log(`Synced Campaign #${c.onChainId}: ${c.title}`);
    }

    const total = await Campaign.countDocuments();
    console.log(`Total Campaigns in MongoDB: ${total}`);
    process.exit(0);
  } catch (err) {
    console.error("Error seeding campaigns:", err);
    process.exit(1);
  }
}

seedCampaigns();
