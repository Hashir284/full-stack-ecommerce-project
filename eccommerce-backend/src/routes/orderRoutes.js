import express from "express";
import {
  createOrder,
  getOrders,
  getMyOrders,
  getOrder,
  getGuestOrders,
  claimGuestOrders,
  updateMyOrder,
  updateOrderStatus,
  deleteOrder,
} from "../controllers/orderController.js";
import { protect, optionalAuth, authorize } from "../middleware/auth.js";

const router = express.Router();

// router.use(protect);

// Customer routes (used by storefront)
// POST / accepts guest orders (optional auth); email is required on the order.
router.post("/", optionalAuth, createOrder);
router.get("/my-orders",protect, getMyOrders);
// Guest order lookup: ?guestId=... or ?orderId=...&email=...
router.get("/guest", getGuestOrders);
// Link guest orders to account after login (matches guestId + account email).
router.post("/claim", protect, claimGuestOrders);
// Guests can view their order by passing ?email=<order email>.
router.get("/:id", optionalAuth, getOrder);
router.put("/:id",protect, updateMyOrder);
router.delete("/:id",protect, deleteOrder);

// Admin routes
router.get("/", protect, authorize("admin"), getOrders);
router.put("/:id/status", protect, authorize("admin"), updateOrderStatus);

export default router;
