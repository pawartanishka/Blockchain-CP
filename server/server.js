const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/database");

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:5173",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(null, true); // Permissive in local development
      }
    },
    credentials: true,
  })
);

app.use(express.json());

// Base Route
app.get("/", (req, res) => {
  res.json({
    message: "Transparent Charity Backend & Transparency Dashboard API is Running!",
    status: "Success",
    module: "Member 3 — Backend, Database & Transparency Dashboard",
    network: "Ethereum Sepolia (11155111)",
    contract: process.env.CONTRACT_ADDRESS || "0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a",
  });
});

// Health check API
app.get("/api/health", (req, res) => {
  res.json({
    server: "Online",
    application: "Transparent Charity",
    database: "MongoDB Connection Initialized",
    contractBinding: "Sepolia 0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/campaigns", require("./routes/campaignRoutes"));
app.use("/api/grants", require("./routes/grantRoutes"));
app.use("/api/beneficiaries", require("./routes/beneficiaryRoutes"));
app.use("/api/transparency", require("./routes/transparencyRoutes"));

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "API endpoint not found" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[Server] Member 3 backend running on port ${PORT}`);
  console.log(`[Server] Health check available at: http://localhost:${PORT}/api/health`);
});
