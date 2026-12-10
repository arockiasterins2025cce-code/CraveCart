import { Router } from "express";
import Category from "../models/Category.js";
import Food from "../models/Food.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", async (req, res) => {
  return res.json({ categories: await Category.find().sort({ name: 1 }) });
});

router.post("/", authenticate, requireAdmin, async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (name.length < 2 || name.length > 40) return res.status(400).json({ message: "Category name must be 2–40 characters." });
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const category = await Category.create({ name, slug, emoji: req.body.emoji || "🍽️" });
  return res.status(201).json({ category });
});

router.patch("/:id", authenticate, requireAdmin, async (req, res) => {
  const updates = {};
  if (typeof req.body.name === "string") {
    const name = req.body.name.trim();
    if (name.length < 2 || name.length > 40) return res.status(400).json({ message: "Category name must be 2–40 characters." });
    updates.name = name;
    updates.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  if (typeof req.body.emoji === "string") updates.emoji = req.body.emoji.slice(0, 12);
  if (!Object.keys(updates).length) return res.status(400).json({ message: "Provide a category name or emoji to update." });
  const category = await Category.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!category) return res.status(404).json({ message: "Category not found." });
  return res.json({ category });
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: "Category not found." });
  if (await Food.exists({ category: category._id, available: true })) {
    return res.status(409).json({ message: "Move or remove this category's dishes before deleting it." });
  }
  await category.deleteOne();
  return res.json({ message: "Category deleted." });
});

export default router;
