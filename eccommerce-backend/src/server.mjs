import dns from "node:dns";
try {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
} catch (e) {
  console.warn("DNS warning:", e.message);
}

import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import settingRoutes from './routes/settingRoutes.js';
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import shopRoutes from "./routes/shopRoutes.js";

const app = express();

// --- Path Normalizer Middleware for Vercel Rewrites ---
app.use((req, res, next) => {
  if (req.url.startsWith("/src/server.mjs")) {
    req.url = req.url.replace("/src/server.mjs", "");
    if (req.url === "" || req.url.startsWith("?")) {
      req.url = "/" + req.url;
    }
  }
  next();
});

// --- Dynamic CORS Allowed Origins ---
const allowedOrigins = [
  "https://mughalstore.vercel.app",
  "http://localhost:5173",
  "http://localhost:3000",
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map(o => o.trim()) : [])
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, or server-to-server)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      // In production fallback, allow all or specify
      callback(null, true);
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.use(cors(corsOptions));

// Explicitly respond 200 OK to all OPTIONS preflight requests
app.options("*", cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Lazy Database Connection Middleware ---
app.use(async (req, res, next) => {
  if (req.method === "OPTIONS" || req.path === "/favicon.ico" || req.path === "/api/health") {
    return next();
  }
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection error:", error.message);
    res.status(500).json({ success: false, message: "Database Connection Failed" });
  }
});

// --- Health Check ---
app.get("/favicon.ico", (req, res) => res.status(204).end());
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is running" });
});

app.get("/", (req, res) => {
  res.json({ message: "API is working" });
});

// --- Routes ---
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/shop", shopRoutes);
app.use("/api/store", settingRoutes);

// --- Error Handling ---
app.use(notFound);
app.use(errorHandler);

// Local Dev Listener
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;