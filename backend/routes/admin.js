import { Router } from "express";
import User from "../models/User.js";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(authenticate, requireAdmin);

router.get("/stats", async (req, res) => {
  const [users, vendors, pendingVendors, foods, orders, revenue] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "vendor", vendorApproved: true }),
    User.countDocuments({ role: "vendor", vendorApproved: false }),
    Food.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: "Cancelled" } } }, { $group: { _id: null, total: { $sum: "$total" } } }])
  ]);
  return res.json({ stats: { users, vendors, pendingVendors, foods, orders, revenue: revenue[0]?.total || 0 } });
});

router.get("/users", async (req, res) => {
  return res.json({ users: await User.find({ role: { $in: ["customer", "vendor"] } }).select("name email role vendorApproved address createdAt").sort({ createdAt: -1 }) });
});

router.patch("/vendors/:id/approval", async (req, res) => {
  if (typeof req.body.approved !== "boolean") return res.status(400).json({ message: "Approval must be true or false." });
  const vendor = await User.findOneAndUpdate(
    { _id: req.params.id, role: "vendor" },
    { vendorApproved: req.body.approved },
    { new: true, runValidators: true }
  ).select("name email role vendorApproved createdAt");
  if (!vendor) return res.status(404).json({ message: "Vendor account not found." });
  return res.json({ vendor });
});

router.patch("/users/:id", async (req, res) => {
  const updates = {};
  if (typeof req.body.name === "string") {
    const name = req.body.name.trim();
    if (name.length < 2 || name.length > 80) return res.status(400).json({ message: "Name must be between 2 and 80 characters." });
    updates.name = name;
  }
  if (typeof req.body.address === "string") {
    const address = req.body.address.trim();
    if (address.length > 300) return res.status(400).json({ message: "Address must be 300 characters or fewer." });
    updates.address = address;
  }
  if (!Object.keys(updates).length) return res.status(400).json({ message: "Provide a name or delivery address to update." });
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: { $in: ["customer", "vendor"] } },
    { $set: updates },
    { new: true, runValidators: true }
  ).select("name email role vendorApproved address createdAt");
  if (!user) return res.status(404).json({ message: "User not found." });
  return res.json({ user });
});

export default router;
