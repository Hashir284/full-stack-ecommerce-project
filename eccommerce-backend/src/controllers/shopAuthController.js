// Customer-facing auth, separate from the admin authController so the
// admin panel's "admin only" login rule is never touched.
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { success, failure } from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// @desc    Register a new customer
// @route   POST /api/shop/auth/register
// @access  Public
export const registerCustomer = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return failure(res, 400, "Name, email and password are required");
  }
  if (password.length < 6) {
    return failure(res, 400, "Password must be at least 6 characters");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return failure(res, 400, "An account with this email already exists");
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: "user",
  });

  const token = generateToken(user._id);
  return success(res, 201, "Account created successfully", {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

// @desc    Customer login (any active account, admin or customer)
// @route   POST /api/shop/auth/login
// @access  Public
export const loginCustomer = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return failure(res, 400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user) return failure(res, 401, "Invalid email or password");
  if (!user.isActive) return failure(res, 403, "This account has been deactivated");

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return failure(res, 401, "Invalid email or password");

  const token = generateToken(user._id);
  return success(res, 200, "Login successful", {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

// @desc    Get current customer
// @route   GET /api/shop/auth/me
// @access  Private
export const getCustomerMe = asyncHandler(async (req, res) => {
  return success(res, 200, "Current user fetched", req.user);
});
