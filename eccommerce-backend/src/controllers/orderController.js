import Order from "../models/Order.js";
import User from "../models/User.js";
import { success, failure } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const VALID_ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

// Helper function: Check if order is within 24 hours of creation
const isWithin24Hours = (createdAt) => {
  const timeDifference = Date.now() - new Date(createdAt).getTime();
  const hoursDifference = timeDifference / (1000 * 60 * 60);
  return hoursDifference <= 24;
};

// @desc    Create a new order (Customer)
// @route   POST /api/orders
// @access  Private (User)
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, subtotal, discount, shipping } = req.body;

  if (!items || items.length === 0) {
    return failure(res, 400, "Order must contain at least one item");
  }

  // Calculate total with shipping fee
  const shippingFee = Number(shipping) || 0;
  const calculatedSubtotal = Number(subtotal) || 0;
  const calculatedDiscount = Number(discount) || 0;
  const total = calculatedSubtotal + shippingFee - calculatedDiscount;

  const order = await Order.create({
    user: req.user._id,
    items,
    shippingAddress,
    paymentMethod,
    subtotal: calculatedSubtotal,
    discount: calculatedDiscount,
    shipping: shippingFee, // Shipping price included
    total,
  });

  return success(res, 201, "Order placed successfully", order);
});

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my-orders
// @access  Private (User)
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  return success(res, 200, "User orders fetched successfully", orders);
});

// @desc    Update order / shipping address (User - within 24 hours)
// @route   PUT /api/orders/:id
// @access  Private (User)
export const updateMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) return failure(res, 404, "Order not found");

  // Check ownership (Admin skip kar sakta hai)
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return failure(res, 403, "You are not authorized to edit this order");
  }

  // Check 24-hour limit for non-admins
  if (req.user.role !== "admin" && !isWithin24Hours(order.createdAt)) {
    return failure(res, 400, "Order cannot be edited after 24 hours of placement");
  }

  // Shipped / Delivered order edit nahi ho sakta
  if (["Shipped", "Delivered", "Cancelled"].includes(order.orderStatus)) {
    return failure(res, 400, `Cannot edit order when it is already ${order.orderStatus}`);
  }

  // Updates allowed: items, shippingAddress, shipping charges calculation
  if (req.body.shippingAddress) order.shippingAddress = req.body.shippingAddress;
  if (req.body.items) order.items = req.body.items;
  if (req.body.shipping !== undefined) order.shipping = req.body.shipping;
  if (req.body.subtotal !== undefined) order.subtotal = req.body.subtotal;
  if (req.body.discount !== undefined) order.discount = req.body.discount;

  // Recalculate Total
  order.total = order.subtotal + order.shipping - order.discount;

  await order.save();

  return success(res, 200, "Order updated successfully", order);
});

// @desc    Cancel/Delete order (User - within 24 hours)
// @route   DELETE /api/orders/:id
// @access  Private (User / Admin)
export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) return failure(res, 404, "Order not found");

  // Check ownership
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return failure(res, 403, "You do not have permission to delete this order");
  }

  // Check 24-hour window for normal users
  if (req.user.role !== "admin" && !isWithin24Hours(order.createdAt)) {
    return failure(res, 400, "Order cannot be deleted or cancelled after 24 hours");
  }

  // Prevent deleting already shipped/delivered orders
  if (req.user.role !== "admin" && ["Shipped", "Delivered"].includes(order.orderStatus)) {
    return failure(res, 400, "Cannot cancel an order that is already shipped or delivered");
  }

  await order.deleteOne();

  return success(res, 200, "Order cancelled/deleted successfully");
});

// @desc    List orders (paginated, searchable, filterable) - Admin
// @route   GET /api/orders
// @access  Private (Admin)
export const getOrders = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const { search, orderStatus, paymentStatus } = req.query;

  const filter = {};
  if (orderStatus && orderStatus !== "all") filter.orderStatus = orderStatus;
  if (paymentStatus && paymentStatus !== "all") filter.paymentStatus = paymentStatus;

  let query = Order.find(filter).populate("user", "name email");

  if (search) {
    const orConditions = [];
    if (search.match(/^[0-9a-fA-F]{24}$/)) {
      orConditions.push({ _id: search });
    }
    const matchingUsers = await User.find({
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    }).select("_id");

    if (matchingUsers.length) {
      orConditions.push({ user: { $in: matchingUsers.map((u) => u._id) } });
    }

    if (orConditions.length) {
      filter.$or = orConditions;
      query = Order.find(filter).populate("user", "name email");
    } else if (!search.match(/^[0-9a-fA-F]{24}$/)) {
      filter._id = null;
      query = Order.find(filter).populate("user", "name email");
    }
  }

  const total = await Order.countDocuments(filter);
  const orders = await query
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return success(res, 200, "Orders fetched successfully", orders, {
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

// @desc    Get single order details
// @route   GET /api/orders/:id
// @access  Private (User / Admin)
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("user", "name email phone")
    .populate("items.product", "name images");

  if (!order) return failure(res, 404, "Order not found");

  // User tabhi dekh sakta hai agar uska apna order ho ya wo admin ho
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return failure(res, 403, "Not authorized to view this order");
  }

  return success(res, 200, "Order fetched successfully", order);
});

// @desc    Update order status (Admin side)
// @route   PUT /api/orders/:id/status
// @access  Private (Admin)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;

  if (orderStatus && !VALID_ORDER_STATUSES.includes(orderStatus)) {
    return failure(res, 400, "Invalid order status");
  }

  const order = await Order.findById(req.params.id);
  if (!order) return failure(res, 404, "Order not found");

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;

  await order.save();

  return success(res, 200, "Order status updated successfully", order);
});