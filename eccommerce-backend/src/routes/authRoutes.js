import express from "express";
import {
  login,
  googleLogin,
  forgotPassword, // <-- Added
  resetPassword,  // <-- Added
  getMe,
  logout,
  updateProfile,
  changePassword,register
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/login", login);
router.post("/register", register);
router.post("/google", googleLogin);
router.post("/forgot-password", forgotPassword); // <-- Added route
router.post("/reset-password", resetPassword);   // <-- Added route

router.get("/me", protect, getMe);
router.post("/logout", protect, logout);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

export default router;