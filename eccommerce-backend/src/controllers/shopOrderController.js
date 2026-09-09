import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { success, failure } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const FREE_SHIPPING_THRESHOLD = 150;
const FLAT_SHIPPING = 9.99;

// @desc    Place an order from a list of {productId, quantity}
// @route   POST /api/shop/orders
// @access  Private
// The client only sends product IDs + quantities + shipping address.
// Every price used to compute the order total is re-read from the
// database here, so a tampered client request can never change what
// gets charged.
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return failure(res, 400, "Your cart is empty");
  }
  if (!shippingAddress?.fullName || !shippingAddress?.addressLine1 || !shippingAddress?.city || !shippingAddress?.country) {
    return failure(res, 400, "Complete shipping address is required");
  }

  const productIds = items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: productIds }, isActive: true });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(String(item.productId));
    const quantity = Number(item.quantity) || 0;

    if (!product) {
      return failure(res, 400, `One of the items in your cart is no longer available`);
    }
    if (quantity < 1) {
      return failure(res, 400, `Invalid quantity for ${product.name}`);
    }
    if (product.stock < quantity) {
      return failure(res, 400, `Only ${product.stock} unit(s) of "${product.name}" left in stock`);
    }

    const unitPrice = product.discountPrice || product.price;
    subtotal += unitPrice * quantity;

    orderItems.push({
      product: product._id,
      name: product.name,
      price: unitPrice,
      quantity,
      image: product.images?.[0] || "",
    });
  }

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const discount = 0;
  const total = Math.max(subtotal + shipping - discount, 0);

  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      // Decrement stock atomically for every item, failing the whole
      // order if anything is out of stock by the time we get here.
      for (const item of orderItems) {
        const updated = await Product.findOneAndUpdate(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true, session }
        );
        if (!updated) {
          throw new Error(`"${item.name}" just sold out - please update your cart`);
        }
      }

      const [created] = await Order.create(
        [
          {
            user: req.user._id,
            items: orderItems,
            subtotal,
            discount,
            shipping,
            total,
            paymentMethod: paymentMethod || "cod",
            paymentStatus: "Pending",
            orderStatus: "Pending",
            shippingAddress,
          },
        ],
        { session }
      );
      order = created;
    });
  } catch (err) {
    return failure(res, 400, err.message || "Failed to place order");
  } finally {
    session.endSession();
  }

  return success(res, 201, "Order placed successfully", order);
});

// @desc    Get the logged-in customer's own order history
// @route   GET /api/shop/orders
// @access  Private
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  return success(res, 200, "Orders fetched successfully", orders);
});

// @desc    Get one of the logged-in customer's own orders
// @route   GET /api/shop/orders/:id
// @access  Private
export const getMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return failure(res, 404, "Order not found");
  return success(res, 200, "Order fetched successfully", order);
});
