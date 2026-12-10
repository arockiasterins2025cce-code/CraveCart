import { Router } from "express";
import Food from "../models/Food.js";
import Category from "../models/Category.js";
import { authenticate, requireAdmin, requireApprovedVendor, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/admin/all", authenticate, requireAdmin, async (req, res) => {
  const foods = await Food.find().populate("category", "name slug emoji").populate("vendor", "name email").sort({ createdAt: -1 });
  return res.json({ foods });
});

router.get("/vendor/all", authenticate, requireRole("vendor"), async (req, res) => {
  const foods = await Food.find({ vendor: req.user.id })
    .populate("category", "name slug emoji")
    .sort({ createdAt: -1 });
  return res.json({ foods });
});

router.get("/", async (req, res) => {
  const filter = { available: true };
  if (req.query.homemade === "true") filter.homemade = true;
  if (req.query.maxPrice !== undefined) {
    const maxPrice = Number(req.query.maxPrice);
    if (!Number.isFinite(maxPrice) || maxPrice < 0) {
      return res.status(400).json({ message: "Budget must be a non-negative number." });
    }
    filter.price = { $lte: maxPrice };
  }
  if (typeof req.query.category === "string" && req.query.category) {
    const category = await Category.findOne({ slug: req.query.category });
    if (!category) return res.json({ foods: [] });
    filter.category = category._id;
  }
  if (typeof req.query.search === "string" && req.query.search.trim()) {
    const escapedSearch = req.query.search.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.name = { $regex: escapedSearch, $options: "i" };
  }
  const foods = await Food.find(filter)
    .populate("category", "name slug emoji")
    .populate("vendor", "name")
    .sort({ popular: -1, createdAt: -1 });
  return res.json({ foods });
});

router.get("/:id", async (req, res) => {
  const food = await Food.findOne({ _id: req.params.id, available: true }).populate("category", "name slug emoji").populate("vendor", "name");
  if (!food) return res.status(404).json({ message: "Dish not found." });
  return res.json({ food });
});

router.post("/", authenticate, async (req, res, next) => {
  if (req.user.role === "admin") return next();
  if (req.user.role === "vendor") return requireApprovedVendor(req, res, next);
  return res.status(403).json({ message: "Only approved vendors and administrators can add dishes." });
}, async (req, res) => {
  const { name, description, price, image, category, popular, available, homemade } = req.body;
  const isVendor = req.user.role === "vendor";
  const food = await Food.create({
    name, description, price, image, category, popular, available,
    homemade: Boolean(homemade),
    vendor: isVendor ? req.user.id : null
  });
  return res.status(201).json({ food: await food.populate("category", "name slug emoji") });
});

router.patch("/:id", authenticate, async (req, res, next) => {
  if (req.user.role === "admin") return next();
  if (req.user.role === "vendor") return requireApprovedVendor(req, res, next);
  return res.status(403).json({ message: "Only approved vendors and administrators can edit dishes." });
}, async (req, res) => {
  const filter = req.user.role === "admin"
    ? { _id: req.params.id }
    : { _id: req.params.id, vendor: req.user.id };
  const updates = { ...req.body };
  delete updates.vendor;
  const food = await Food.findOneAndUpdate(filter, updates, { new: true, runValidators: true })
    .populate("category", "name slug emoji");
  if (!food) return res.status(404).json({ message: "Dish not found." });
  return res.json({ food });
});

router.delete("/:id", authenticate, async (req, res, next) => {
  if (req.user.role === "admin") return next();
  if (req.user.role === "vendor") return requireApprovedVendor(req, res, next);
  return res.status(403).json({ message: "Only approved vendors and administrators can remove dishes." });
}, async (req, res) => {
  const filter = req.user.role === "admin"
    ? { _id: req.params.id }
    : { _id: req.params.id, vendor: req.user.id };
  const food = await Food.findOneAndUpdate(filter, { available: false }, { new: true });
  if (!food) return res.status(404).json({ message: "Dish not found." });
  return res.json({ message: "Dish removed from the menu." });
});

export default router;
