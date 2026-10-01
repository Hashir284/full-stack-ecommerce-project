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

// router.use(protect);

// Customer routes (used by storefront)
router.post("/", createOrder);
router.get("/my-orders", getMyOrders);
router.get("/:id", getOrder);
router.put("/:id", updateMyOrder);
router.delete("/:id", deleteOrder);

// Admin routes
router.get("/", protect, authorize("admin"), getOrders);
router.put("/:id/status", protect, authorize("admin"), updateOrderStatus);

export default router;
