import User from "../models/User.js";
import Product from "../models/Product.js";
import { success, failure } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { isObjectId } from "../utils/validate.js";

// GET /api/shop/wishlist
export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "wishlist",
    match: { isActive: true },
  });
  const list = (user?.wishlist || []).filter(Boolean);
  return success(res, 200, "Wishlist fetched successfully", list);
});

// POST /api/shop/wishlist/:productId
export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!isObjectId(productId)) {
    return failure(res, 400, "Invalid product ID");
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    return failure(res, 404, "Product not found");
  }

  const user = await User.findById(req.user._id);
  if (!user.wishlist.some((id) => id.equals(product._id))) {
    user.wishlist.push(product._id);
    await user.save();
  }
  return success(res, 200, "Added to wishlist");
});

// DELETE /api/shop/wishlist/:productId
export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!isObjectId(productId)) {
    return failure(res, 400, "Invalid product ID");
  }

  const user = await User.findById(req.user._id);
  user.wishlist = user.wishlist.filter((id) => !id.equals(productId));
  await user.save();
  return success(res, 200, "Removed from wishlist");
});

// Merge a list of product ids (or product objects) into the user's wishlist without duplicates.
export const mergeWishlistForUser = async (user, rawIds = []) => {
  const list = Array.isArray(rawIds) ? rawIds : [];
  const uniqueIds = [
    ...new Set(
      list
        .map((v) => {
          if (typeof v === "string") return v;
          if (v && typeof v === "object") return String(v._id || v.id || v.productId || "");
          return "";
        })
        .filter((v) => isObjectId(v))
    ),
  ];

  if (uniqueIds.length) {
    const activeProducts = await Product.find({
      _id: { $in: uniqueIds },
      isActive: true,
    }).select("_id");

    const existing = new Set((user.wishlist || []).map((id) => String(id)));
    let changed = false;
    for (const p of activeProducts) {
      const pid = String(p._id);
      if (!existing.has(pid)) {
        user.wishlist.push(p._id);
        existing.add(pid);
        changed = true;
      }
    }
    if (changed) await user.save();
  }

  await user.populate({ path: "wishlist", match: { isActive: true } });
  return (user.wishlist || []).filter(Boolean);
};

// POST /api/shop/wishlist/sync
export const syncWishlist = asyncHandler(async (req, res) => {
  const rawIds = req.body?.productIds ?? req.body?.wishlistIds ?? req.body?.wishlist ?? [];
  const user = await User.findById(req.user._id);
  if (!user) return failure(res, 404, "User not found");

  const wishlist = await mergeWishlistForUser(user, rawIds);
  return success(res, 200, "Wishlist synced successfully", wishlist);
});
