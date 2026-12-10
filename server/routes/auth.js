import { Router } from "express";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import { createPasswordResetToken, hashPasswordResetToken } from "../utils/passwordReset.js";
import { isEmailDeliveryConfigured, sendPasswordResetEmail } from "../utils/email.js";
import User from "../models/User.js";
import { authenticate } from "../middleware/auth.js";
import { z } from "zod";
import { validate } from "../middleware/validate.js";

const router = Router();
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many password reset requests. Try again later." }
});
const resetRequestMessage = "If an account exists for that email, a reset link will be sent.";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1),
  role: z.enum(["customer", "vendor"]).optional()
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1)
});

function createToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters.");
  }
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
}

function setSessionCookie(res, token) {
  res.cookie("cravecart_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/"
  });
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    vendorApproved: user.vendorApproved,
    address: user.address
  };
}

router.post("/register", validate(registerSchema), async (req, res) => {
  const { name, email, password } = req.body;
  const role = req.body.role === "vendor" ? "vendor" : "customer";
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
    return res.status(400).json({ message: "Name must be between 2 and 80 characters." });
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (typeof password !== "string" || password.length === 0) {
    return res.status(400).json({ message: "Password is required." });
  }
  try {
    const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), password, role });
    const token = createToken(user);
    setSessionCookie(res, token);
    return res.status(201).json({ success: true, user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(409).json({ message: "Unable to create this account. If you already have an account, try signing in." });
    }
    throw error;
  }
});

router.post("/login", validate(loginSchema), async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const user = await User.findOne({ email }).select("+password +loginAttempts +lockoutUntil");
  if (user?.lockoutUntil && user.lockoutUntil > new Date()) {
    return res.status(423).json({ success: false, message: "Account temporarily locked. Try again later." });
  }
  if (!user || !(await user.comparePassword(password))) {
    if (user) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= 5) {
        user.lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
        user.loginAttempts = 0;
      }
      await user.save();
    }
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  user.loginAttempts = 0;
  user.lockoutUntil = undefined;
  await user.save();
  const token = createToken(user);
  setSessionCookie(res, token);
  return res.json({ success: true, user: publicUser(user) });
});

router.post("/forgot-password", passwordResetLimiter, async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (!isEmailDeliveryConfigured()) {
    return res.status(503).json({ message: "Password reset email is not configured on this server." });
  }

  const user = await User.findOne({ email }).select("+passwordResetTokenHash +passwordResetExpiresAt");
  if (!user) return res.json({ message: resetRequestMessage });

  const reset = createPasswordResetToken();
  user.passwordResetTokenHash = reset.tokenHash;
  user.passwordResetExpiresAt = reset.expiresAt;
  await user.save();

  try {
    await sendPasswordResetEmail(user.email, reset.token);
  } catch (error) {
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();
    throw error;
  }

  return res.json({ message: resetRequestMessage });
});

router.post("/reset-password", passwordResetLimiter, async (req, res) => {
  const { token, password } = req.body;
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
    return res.status(400).json({ message: "This reset link is invalid or expired. Request a new one." });
  }
  if (typeof password !== "string" || password.length === 0) {
    return res.status(400).json({ success: false, message: "Password is required." });
  }

  const user = await User.findOne({
    passwordResetTokenHash: hashPasswordResetToken(token),
    passwordResetExpiresAt: { $gt: new Date() }
  }).select("+passwordResetTokenHash +passwordResetExpiresAt");
  if (!user) {
    return res.status(400).json({ message: "This reset link is invalid or expired. Request a new one." });
  }

  user.password = password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();
  return res.json({ message: "Your password has been reset. You can now sign in." });
});

router.get("/me", authenticate, async (req, res) => {
  const user = await User.findById(req.user.id).select("name email role vendorApproved address");
  return res.json({ user: publicUser(user) });
});

router.post("/logout", authenticate, (req, res) => {
  res.clearCookie("cravecart_session", { httpOnly: true, sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", secure: process.env.NODE_ENV === "production", path: "/" });
  return res.json({ success: true, message: "Signed out." });
});

export default router;
