import mongoose from "mongoose";
import dns from "node:dns";

// Enforce reliable IPv4 DNS resolution for Vercel Serverless
try {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
} catch (err) {
  console.warn("DNS setServers warning:", err.message);
}

const connectDB = async () => {
  // Connection caching for Serverless performance
  if (mongoose.connection.readyState >= 1) {
    return;
  }

  const uri = process?.env?.MONGO_URI;

  if (!uri) {
    console.error("MONGO_URI is not set in the environment.");
    throw new Error("MONGO_URI is missing");
  }

  try {
    mongoose.set("strictQuery", true);
    
    const conn = await mongoose.connect(uri, {
      family: 4, // IPv4 network only (solves Vercel SRV lookup failures)
      serverSelectionTimeoutMS: 10000, // 10s timeout before failing
      connectTimeoutMS: 10000,
    });
    
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

export default connectDB;