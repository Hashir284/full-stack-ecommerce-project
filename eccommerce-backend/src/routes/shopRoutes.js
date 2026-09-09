import express from "express";
import { protect } from "../middleware/auth.js";
import { registerCustomer, loginCustomer, getCustomerMe } from "../controllers/shopAuthController.js";
import {
  getPublicProducts,
  getPublicProductBySlug,
  getPublicCategories,
  getPublicCategoryProducts,
  getSpotlightProduct,
} from "../controllers/shopProductController.js";
import { getWishlist, addToWishlist, removeFromWishlist } from "../controllers/wishlistController.js";
import { createOrder, getMyOrders, getMyOrder } from "../controllers/shopOrderController.js";

const router = express.Router();

// --- Auth ---
router.post("/auth/register", registerCustomer);
router.post("/auth/login", loginCustomer);
router.get("/auth/me", protect, getCustomerMe);

// --- Products & categories (public) ---
router.get("/products", getPublicProducts);
router.get("/products/:slug", getPublicProductBySlug);
router.get("/categories", getPublicCategories);
router.get("/categories/:name", getPublicCategoryProducts);
router.get("/spotlight", getSpotlightProduct);

// --- Wishlist (customer only) ---
router.get("/wishlist", protect, getWishlist);
router.post("/wishlist/:productId", protect, addToWishlist);
router.delete("/wishlist/:productId", protect, removeFromWishlist);

// --- Orders (customer only, scoped to their own orders) ---
router.post("/orders", protect, createOrder);
router.get("/orders", protect, getMyOrders);
router.get("/orders/:id", protect, getMyOrder);

export default router;
