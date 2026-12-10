import { Router } from "express";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", async (req, res) => {
  const foodId = typeof req.query.foodId === "string" ? req.query.foodId : "";
  if (!foodId) return res.status(400).json({ message: "A dish identifier is required." });
  return res.json({
    reviews: await Review.find({ food: foodId }).populate("user", "name").sort({ createdAt: -1 })
  });
});

router.post("/", authenticate, requireRole("customer"), async (req, res) => {
  const { foodId, rating, comment = "" } = req.body;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || typeof comment !== "string" || comment.length > 500) {
    return res.status(400).json({ message: "Rating must be 1–5 and a review must be 500 characters or fewer." });
  }
  const food = await Food.findById(foodId).select("_id");
  if (!food) return res.status(404).json({ message: "Dish not found." });
  const hasOrdered = await Order.exists({
    user: req.user.id,
    status: "Delivered",
    "items.food": food._id
  });
  if (!hasOrdered) return res.status(403).json({ message: "You can review a dish after it has been delivered to you." });
  const review = await Review.findOneAndUpdate(
    { user: req.user.id, food: food._id },
    { rating, comment: comment.trim() },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).populate("user", "name");
  return res.status(201).json({ review });
});

export default router;
