const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/transparent_charity");
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[Database Warning] Could not connect to local MongoDB (${error.message}).`);
    console.warn(`[Database Warning] The server will still run in API-ready mode. Start MongoDB to enable database persistence.`);
  }
};

module.exports = connectDB;
