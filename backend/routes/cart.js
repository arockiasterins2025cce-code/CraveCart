import { Router } from "express";
import User from "../models/User.js";
import Food from "../models/Food.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/", async (req, res) => {
  const user = await User.findById(req.user.id).populate({
    path: "cart.food",
    select: "name description price image category available",
    populate: { path: "category", select: "name slug emoji" }
  });
  const items = user.cart
    .filter((item) => item.food?.available)
    .map((item) => ({ food: item.food, quantity: item.quantity }));
  return res.json({ items });
});

router.put("/", async (req, res) => {
  if (!Array.isArray(req.body.items) || req.body.items.length > 50) {
    return res.status(400).json({ message: "Cart must contain no more than 50 items." });
  }
  const requested = new Map();
  for (const item of req.body.items) {
    if (!item || typeof item.foodId !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      return res.status(400).json({ message: "Each cart item needs a valid dish and quantity (1–99)." });
    }
    requested.set(item.foodId, item.quantity);
  }
  const foods = await Food.find({ _id: { $in: [...requested.keys()] }, available: true }).select("_id");
  if (foods.length !== requested.size) return res.status(400).json({ message: "One or more dishes are no longer available." });
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: { cart: foods.map((food) => ({ food: food._id, quantity: requested.get(food.id) })) } },
    { new: true }
  ).populate("cart.food", "name price image available");
  return res.json({ items: user.cart.filter((item) => item.food?.available).map((item) => ({ food: item.food, quantity: item.quantity })) });
});

export default router;
