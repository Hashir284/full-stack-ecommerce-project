import express from "express";
import {
  createOrder,
  getOrders,
  getMyOrders,
  getOrder,
  updateMyOrder,
  updateOrderStatus,
  deleteOrder,
} from "../controllers/orderController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// ---- CUSTOMER & ADMIN ROUTES (Logged in users) ----
router.use(protect); // Ensure user is authenticated

router.post("/", createOrder);                  // Naya order create karne ke liye
router.get("/my-orders", getMyOrders);          // User ke apne orders
router.get("/:id", getOrder);                    // Order details dekhne ke liye
router.put("/:id", updateMyOrder);              // 24 hours ke andar edit karne ke liye
router.delete("/:id", deleteOrder);             // 24 hours ke andar cancel/delete karne ke liye

// ---- ADMIN ONLY ROUTES ----
router.get("/", authorize("admin"), getOrders);                  // Tamam orders list dekhna
router.put("/:id/status", authorize("admin"), updateOrderStatus); // Order status change karna

export default router;