import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function authenticate(req, res, next) {
  const bearerToken = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;
  const token = req.cookies?.cravecart_session || bearerToken;
  if (!token) return res.status(401).json({ message: "Please sign in to continue." });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
  const user = await User.findById(payload.sub).select("_id name email role vendorApproved address addresses");
  if (!user) return res.status(401).json({ message: "Your account is no longer available." });
  req.user = user;
  return next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Administrator access is required." });
  }
  return next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ message: "You do not have permission to access this resource." });
    }
    return next();
  };
}

export function requireApprovedVendor(req, res, next) {
  if (req.user?.role !== "vendor" || !req.user.vendorApproved) {
    return res.status(403).json({ message: "Your vendor account must be approved before managing marketplace listings." });
  }
  return next();
}
