import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { success, failure } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { isObjectId } from "../utils/validate.js";
import { mergeWishlistForUser } from "./wishlistController.js";

const MAX_QTY = 50;

const extractProductId = (item) => {
  if (item === null || item === undefined) return "";
  if (typeof item !== "object") return String(item);
  const raw = item.product ?? item.productId ?? item._id ?? item.id;
  if (raw && typeof raw === "object") return String(raw._id || raw.id || "");
  return String(raw || "");
};

const extractQty = (item) => {
  const q = Number(item && typeof item === "object" ? item.quantity : 1);
  if (!Number.isFinite(q)) return 1;
  return Math.min(Math.max(Math.floor(q), 1), MAX_QTY);
};

// Normalize raw payload items into [{ product, quantity }] and de-duplicate by product id.
const normalizeIncoming = (rawItems) => {
  const map = new Map();
  for (const item of Array.isArray(rawItems) ? rawItems : []) {
    const id = extractProductId(item);
    if (!isObjectId(id)) continue;
    const qty = extractQty(item);
    map.set(id, Math.min((map.get(id) || 0) + qty, MAX_QTY));
  }
  return [...map.entries()].map(([product, quantity]) => ({ product, quantity }));
};

const toClientItem = (item) => {
  const p = item && item.product && typeof item.product === "object" ? item.product : null;
  if (!p || !p._id) return null;
  const stock = Number(p.stock ?? 0);
  return {
    productId: String(p._id),
    name: p.name,
    price: p.price,
    discountPrice: p.discountPrice,
    image: Array.isArray(p.images) ? p.images[0] || "" : p.images || "",
    stock,
    quantity: Math.min(Number(item.quantity) || 1, MAX_QTY),
    brand: p.brand || "",
    slug: String(p._id),
  };
};

const loadClientCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: "items.product",
    match: { isActive: true },
  });
  if (!cart) return [];
  return (cart.items || []).map(toClientItem).filter(Boolean);
};

// Merge incoming items into the saved cart, de-duplicating products and capping quantity.
export const mergeCartForUser = async (userId, rawItems) => {
  const incoming = normalizeIncoming(rawItems);

  const cart = (await Cart.findOne({ user: userId })) || new Cart({ user: userId, items: [] });
  const existingMap = new Map();
  for (const item of cart.items) {
    const id = String(item.product);
    existingMap.set(id, Math.min((existingMap.get(id) || 0) + (Number(item.quantity) || 0), MAX_QTY));
  }

  const ids = [...new Set([...existingMap.keys(), ...incoming.map((i) => i.product)])];
  const activeProducts = ids.length
    ? await Product.find({ _id: { $in: ids }, isActive: true }).select("_id")
    : [];
  const activeSet = new Set(activeProducts.map((p) => String(p._id)));

  const merged = new Map();
  for (const [pid, qty] of existingMap) {
    if (activeSet.has(pid)) merged.set(pid, Math.min(qty, MAX_QTY));
  }
  for (const inc of incoming) {
    if (!activeSet.has(inc.product)) continue;
    merged.set(inc.product, Math.min((merged.get(inc.product) || 0) + inc.quantity, MAX_QTY));
  }

  cart.items = [...merged.entries()].map(([product, quantity]) => ({ product, quantity }));
  await cart.save();
  return loadClientCart(userId);
};

// GET /api/shop/cart
export const getCart = asyncHandler(async (req, res) => {
  const items = await loadClientCart(req.user._id);
  return success(res, 200, "Cart fetched successfully", items);
});

// PUT /api/shop/cart (replace saved cart)
export const saveCart = asyncHandler(async (req, res) => {
  const items = normalizeIncoming(req.body?.items ?? req.body?.cartItems ?? []);

  const ids = items.map((i) => i.product);
  const activeIds = ids.length
    ? await Product.find({ _id: { $in: ids }, isActive: true }).distinct("_id")
    : [];
  const activeSet = new Set(activeIds.map(String));
  const clean = items.filter((i) => activeSet.has(i.product));

  const cart = (await Cart.findOne({ user: req.user._id })) || new Cart({ user: req.user._id, items: [] });
  cart.items = clean;
  await cart.save();

  const saved = await loadClientCart(req.user._id);
  return success(res, 200, "Cart saved successfully", saved);
});

// POST /api/shop/cart/sync (merge guest/local cart into DB cart)
export const syncCart = asyncHandler(async (req, res) => {
  const rawItems = req.body?.items ?? req.body?.cartItems ?? req.body?.cart ?? [];
  const merged = await mergeCartForUser(req.user._id, rawItems);
  return success(res, 200, "Cart synced successfully", merged);
});

// POST /api/shop/sync (merge both cart and wishlist in one call)
export const syncAll = asyncHandler(async (req, res) => {
  const rawCart = req.body?.cartItems ?? req.body?.cart ?? req.body?.items ?? [];
  const rawWishlist =
    req.body?.wishlistIds ?? req.body?.wishlist ?? req.body?.productIds ?? [];

  const user = await User.findById(req.user._id);
  if (!user) return failure(res, 404, "User not found");

  const cart = await mergeCartForUser(req.user._id, rawCart);
  const wishlist = await mergeWishlistForUser(user, rawWishlist);

  return success(res, 200, "User data synced successfully", { cart, wishlist });
});
