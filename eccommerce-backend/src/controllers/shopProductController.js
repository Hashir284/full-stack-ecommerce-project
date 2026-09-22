// Public, read-only product/category endpoints for the storefront.
// Only ever returns isActive products - never exposes inactive/draft stock.
import Product from "../models/Product.js";
import { success, failure } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// @desc    List public products (paginated, searchable, filterable, sortable)
// @route   GET /api/shop/products
// @access  Public
export const getPublicProducts = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  // Limit ko maximum 48 tak restrict karein safe side ke liye
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 48);
  const { search, category, sort, minPrice, maxPrice, availability } = req.query;

  const filter = { isActive: true };

  if (search && search.trim() !== "") {
    // Escaping special characters for safe regex query
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: safeSearch, $options: "i" } },
      { brand: { $regex: safeSearch, $options: "i" } },
      { category: { $regex: safeSearch, $options: "i" } },
    ];
  }
  
  if (category) filter.category = category;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice && !isNaN(minPrice)) filter.price.$gte = Number(minPrice);
    if (maxPrice && !isNaN(maxPrice)) filter.price.$lte = Number(maxPrice);
  }

  if (availability === "in-stock") filter.stock = { $gt: 0 };

  let sortOption = { createdAt: -1 };
  if (sort === "price-low") sortOption = { price: 1 };
  if (sort === "price-high") sortOption = { price: -1 };
  if (sort === "name-asc") sortOption = { name: 1 };
  if (sort === "newest") sortOption = { createdAt: -1 };

  // Parallel Execution to save time and prevent Serverless Timeout
  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .select("-__v")
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean() // Fast read performance
  ]);

  return success(res, 200, "Products fetched successfully", products, {
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

// @desc    Get a single public product by slug
// @route   GET /api/shop/products/:slug
// @access  Public
export const getPublicProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true });
  if (!product) return failure(res, 404, "Product not found");

  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  }).limit(4);

  return success(res, 200, "Product fetched successfully", { product, related });
});

// @desc    List distinct categories with product counts
// @route   GET /api/shop/categories
// @access  Public
export const getPublicCategories = asyncHandler(async (req, res) => {
  const categories = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$category", count: { $sum: 1 }, image: { $first: "$images" } } },
    { $project: { _id: 0, name: "$_id", count: 1, image: { $arrayElemAt: ["$image", 0] } } },
    { $sort: { name: 1 } },
  ]);
  return success(res, 200, "Categories fetched successfully", categories);
});

// @desc    Products within one category (by category name used as slug)
// @route   GET /api/shop/categories/:name
// @access  Public
export const getPublicCategoryProducts = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 48);

  const filter = { isActive: true, category: req.params.name };
  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  if (total === 0) {
    const exists = await Product.exists({ category: req.params.name });
    if (!exists) return failure(res, 404, "Category not found");
  }

  return success(res, 200, "Category products fetched successfully", products, {
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

// @desc    A single "spotlight" product (most recently added, in stock)
// @route   GET /api/shop/spotlight
// @access  Public
export const getSpotlightProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ isActive: true, stock: { $gt: 0 } }).sort({ createdAt: -1 });
  if (!product) return success(res, 200, "No spotlight product available", null);
  return success(res, 200, "Spotlight product fetched successfully", product);
});
