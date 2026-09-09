import User from "../models/User.js";
import Product from "../models/Product.js";
import { success, failure } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// @desc    Get the logged-in customer's wishlist
// @route   GET /api/shop/wishlist
// @access  Private
export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "wishlist",
    match: { isActive: true },
  });
  return success(res, 200, "Wishlist fetched successfully", user.wishlist);
});

// @desc    Add a product to the wishlist
// @route   POST /api/shop/wishlist/:productId
// @access  Private
export const addToWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) return failure(res, 404, "Product not found");

  const user = await User.findById(req.user._id);
  if (!user.wishlist.some((id) => id.equals(product._id))) {
    user.wishlist.push(product._id);
    await user.save();
  }
  return success(res, 200, "Added to wishlist");
});

// @desc    Remove a product from the wishlist
// @route   DELETE /api/shop/wishlist/:productId
// @access  Private
export const removeFromWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.wishlist = user.wishlist.filter((id) => !id.equals(req.params.productId));
  await user.save();
  return success(res, 200, "Removed from wishlist");
});
