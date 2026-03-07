const dns = require("node:dns");
const mongoose = require("mongoose");

// Fix querySrv ECONNREFUSED on Windows / restricted networks (Node.js DNS resolver issue)
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MongoDB connection string missing. Set MONGO_URI in .env");
    }

    const conn = await mongoose.connect(uri, {
      autoIndex: true,
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;

