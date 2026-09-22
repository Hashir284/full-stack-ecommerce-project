import dns from "node:dns";

// Prevent SRV DNS lookup failures on Vercel
try {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
} catch (err) {
  console.warn("DNS setServers warning:", err.message);
}

import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

// Routes
import settingRoutes from "./routes/settingRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import shopRoutes from "./routes/shopRoutes.js";

const app = express();

// --- Core middleware ---
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors(
  //   {
  //   origin: (origin, callback) => {
  //     if (!origin || allowedOrigins.includes(origin)) {
  //       callback(null, true);
  //     } else {
  //       callback(null, true); // Production fallbacks
  //     }
  //   },
  //   credentials: true,
  // }
)
);

// Handle preflight requests instantly without waiting for DB
app.options("*", (req, res) => res.sendStatus(204));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Middleware: Lazy DB Connection for Vercel Serverless ---
app.use(async (req, res, next) => {
  // Skip DB connection for static/health routes and OPTIONS
  if (req.method === "OPTIONS" || req.path === "/favicon.ico" || req.path === "/api/health") {
    return next();
  }
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection middleware error:", error.message);
    res.status(500).json({ success: false, message: "Database Connection Failed" });
  }
});

// --- Health check ---
app.get("/favicon.ico", (req, res) => res.status(204).end());
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is running" });
});

app.get("/", (req, res) => {
  res.json({ message: "API is working" });
});

// --- API Routes ---
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/shop", shopRoutes);
app.use("/api/store", settingRoutes);

// --- Error handling ---
app.use(notFound);
app.use(errorHandler);

// Local Development Server (Only runs on local machine, NOT on Vercel)
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  const PORT = process.env.PORT || 4000;
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running locally on port ${PORT}`);
    });
  }).catch((err) => {
    console.error("Local DB Connection Error:", err.message);
  });
}

// Export app for Vercel Serverless Function Engine
export default app;