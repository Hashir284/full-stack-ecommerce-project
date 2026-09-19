import mongoose from "mongoose";
import Order from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import { success, failure } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const VALID_ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

// Helper: Check if order is within 24 hours
const isWithin24Hours = (createdAt) => {
  const timeDifference = Date.now() - new Date(createdAt).getTime();
  const hoursDifference = timeDifference / (1000 * 60 * 60);
  return hoursDifference <= 24;
};

// @desc    Create a new order & reduce product stock
// @route   POST /api/orders
// @access  Private (User)
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, subtotal, discount, shipping } = req.body;

  if (!items || items.length === 0) {
    return failure(res, 400, "Order must contain at least one item");
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Stock check + decrease (atomic)
    for (const item of items) {
      const productId = typeof item.product === "object"
        ? item.product?._id
        : item.product;
      const quantity = Number(item.quantity);

      if (!productId) {
        throw new Error("Product ID is missing in order items");
      }
      if (!quantity || quantity < 1) {
        throw new Error("Invalid quantity");
      }

      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          stock: { $gte: quantity }, // sirf tab update jab stock enough ho
        },
        {
          $inc: { stock: -quantity },
        },
        {
          new: true,
          session,
        }
      );

      if (!updatedProduct) {
        throw new Error(`Product out of stock or not found (ID: ${productId})`);
      }
    }

    // 2. Calculate totals
    const shippingFee = Number(shipping) || 0;
    const calculatedSubtotal = Number(subtotal) || 0;
    const calculatedDiscount = Number(discount) || 0;
    const total = calculatedSubtotal + shippingFee - calculatedDiscount;

    // 3. Create order
    const [order] = await Order.create(
      [
        {
          user: req.user._id,
          items,
          shippingAddress,
          paymentMethod: paymentMethod || "cash on delivery",
          subtotal: calculatedSubtotal,
          discount: calculatedDiscount,
          shipping: shippingFee,
          total,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return success(res, 201, "Order placed successfully", order);
  } catch (error) {
    await session.abortTransaction();
    return failure(res, 400, error.message || "Order failed due to stock issue");
  } finally {
    session.endSession();
  }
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

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return failure(res, 403, "You are not authorized to edit this order");
  }

  if (req.user.role !== "admin" && !isWithin24Hours(order.createdAt)) {
    return failure(res, 400, "Order cannot be edited after 24 hours of placement");
  }

  if (["Shipped", "Delivered", "Cancelled"].includes(order.orderStatus)) {
    return failure(res, 400, `Cannot edit order when it is already ${order.orderStatus}`);
  }

  if (req.body.shippingAddress) order.shippingAddress = req.body.shippingAddress;
  if (req.body.items) order.items = req.body.items;
  if (req.body.shipping !== undefined) order.shipping = req.body.shipping;
  if (req.body.subtotal !== undefined) order.subtotal = req.body.subtotal;
  if (req.body.discount !== undefined) order.discount = req.body.discount;

  order.total = order.subtotal + order.shipping - order.discount;

  await order.save();

  return success(res, 200, "Order updated successfully", order);
});

// @desc    Cancel/Delete order + Restore stock (only if not already Cancelled)
// @route   DELETE /api/orders/:id
// @access  Private (User / Admin)
export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) return failure(res, 404, "Order not found");

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return failure(res, 403, "You do not have permission to delete this order");
  }

  if (req.user.role !== "admin" && !isWithin24Hours(order.createdAt)) {
    return failure(res, 400, "Order cannot be deleted or cancelled after 24 hours");
  }

  if (req.user.role !== "admin" && ["Shipped", "Delivered"].includes(order.orderStatus)) {
    return failure(res, 400, "Cannot cancel an order that is already shipped or delivered");
  }

  // ========== STOCK RESTORE (sirf tab jab pehle se Cancelled na ho) ==========
  if (order.orderStatus !== "Cancelled") {
    for (const item of order.items) {
      const productId = typeof item.product === "object" ? item.product?._id : item.product;

      if (productId && item.quantity > 0) {
        await Product.findByIdAndUpdate(productId, {
          $inc: { stock: Number(item.quantity) },
        });
      }
    }
  }
  // ========================================================================

  await order.deleteOne();

  return success(res, 200, "Order deleted successfully. Stock restored (if needed).");
});

// @desc    List orders - Admin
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

  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return failure(res, 403, "Not authorized to view this order");
  }

  return success(res, 200, "Order fetched successfully", order);
});

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Private (Admin)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;

  if (orderStatus && !VALID_ORDER_STATUSES.includes(orderStatus)) {
    return failure(res, 400, "Invalid order status");
  }

  const order = await Order.findById(req.params.id);
  if (!order) return failure(res, 404, "Order not found");

  const previousStatus = order.orderStatus;

  // Status update
  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;

  // ========== STOCK LOGIC ==========

  // 1. Pending/Processing/Shipped/Delivered → Cancelled  =  stock RESTORE (+)
  if (orderStatus === "Cancelled" && previousStatus !== "Cancelled") {
    for (const item of order.items) {
      const productId = typeof item.product === "object" ? item.product?._id : item.product;
      if (productId && item.quantity > 0) {
        await Product.findByIdAndUpdate(productId, {
          $inc: { stock: Number(item.quantity) },
        });
      }
    }
  }

  // 2. Cancelled → Pending / Processing / Shipped / Delivered  =  stock DEDUCT (-)
  if (
    previousStatus === "Cancelled" &&
    orderStatus &&
    orderStatus !== "Cancelled"
  ) {
    for (const item of order.items) {
      const productId = typeof item.product === "object" ? item.product?._id : item.product;
      const quantity = Number(item.quantity);

      if (productId && quantity > 0) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
            stock: { $gte: quantity }, // enough stock ho tabhi
          },
          {
            $inc: { stock: -quantity },
          },
          { new: true }
        );

        if (!updatedProduct) {
          // stock kam hai to status change mat karo
          order.orderStatus = previousStatus; // rollback
          return failure(
            res,
            400,
            `Not enough stock to reactivate order (Product ID: ${productId})`
          );
        }
      }
    }
  }

  // =================================

  await order.save();

  return success(res, 200, "Order status updated successfully", order);
});