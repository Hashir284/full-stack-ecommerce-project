import express from "express";
import { authorize, protect } from "../middleware/auth.js";
import {
  getPublicProducts,
  getPublicProductBySlug,
  getPublicCategories,
  getPublicCategoryProducts,
  getSpotlightProduct,
  getAllStoreReviews,
  updateStoreReview,
  deleteStoreReview,
} from "../controllers/shopProductController.js";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  syncWishlist,
} from "../controllers/wishlistController.js";
import {
  getCart,
  saveCart,
  syncCart,
  syncAll,
} from "../controllers/cartController.js";
import { createProductReview } from "../controllers/productController.js";

const router = express.Router();

// Public products & categories
router.get("/products", getPublicProducts);
router.get("/products/:slug", getPublicProductBySlug);
router.get("/categories", getPublicCategories);
router.get("/categories/:name", getPublicCategoryProducts);
router.get("/spotlight", getSpotlightProduct);

// Wishlist (auth required)
router.get("/wishlist", protect, getWishlist);
router.post("/wishlist/sync", protect, syncWishlist);
router.post("/wishlist/:productId", protect, addToWishlist);
router.delete("/wishlist/:productId", protect, removeFromWishlist);

// Cart (auth required)
router.get("/cart", protect, getCart);
router.put("/cart", protect, saveCart);
router.post("/cart/sync", protect, syncCart);

// Unified sync: merges guest cart + wishlist into the logged-in account
router.post("/sync", protect, syncAll);

router.route('/:id/reviews').post(protect, createProductReview);

router.route("/reviews")
  .get(protect, authorize("admin"), getAllStoreReviews);              // Get all store reviews

router.route("/reviews/:productId/:reviewId")
  .put(protect, authorize("admin"), updateStoreReview)                // Update a review
  .delete(protect, authorize("admin"), deleteStoreReview);            // Delete a review

export default router;