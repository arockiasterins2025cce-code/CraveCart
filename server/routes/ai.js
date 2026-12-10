import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many AI requests. Please try again shortly." }
});

const aiSchema = z.object({
  message: z.string().trim().min(2).max(500),
  budget: z.number().min(50).max(100000).optional()
});

router.post("/chat", authenticate, limiter, validate(aiSchema), async (req, res) => {
  const { message, budget } = req.body;
  const safeLimit = budget || 200;
  const foods = await Food.find({
    available: true,
    price: { $lte: safeLimit }
  }).limit(20).select("name description price category dietaryTags ingredients isHomemade");

  const lower = message.toLowerCase();
  let matches = foods;
  if (lower.includes("vegetarian") || lower.includes("veg")) {
    matches = matches.filter((food) => (food.dietaryTags || []).some((tag) => /veg/i.test(tag)));
  }
  if (lower.includes("paneer")) {
    matches = matches.filter((food) =>
      `${food.name} ${food.description} ${(food.ingredients || []).join(" ")}`.toLowerCase().includes("paneer")
    );
  }
  if (lower.includes("cancellation")) {
    return res.json({
      success: true,
      answer: "Orders may be cancelled before preparation begins. A delivered order cannot be cancelled.",
      sources: ["CraveCart order policy"]
    });
  }

  const answer = matches.length
    ? `Available options within \u20b9${safeLimit}: ${matches.slice(0, 8).map((food) => `${food.name} (\u20b9${food.price})`).join(", ")}.`
    : `No currently available catalogue items were found within \u20b9${safeLimit}.`;
  return res.json({
    success: true,
    answer,
    sources: matches.slice(0, 8).map((food) => ({ id: String(food._id), name: food.name }))
  });
});

router.post("/recommendations", authenticate, limiter, validate(z.object({
  budget: z.number().min(50).max(100000),
  preferences: z.array(z.string().trim().max(40)).max(10).optional()
})), async (req, res) => {
  const { budget, preferences = [] } = req.body;
  const prior = await Order.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(5).lean();
  const previousNames = new Set(prior.flatMap((order) => order.items.map((item) => item.name)));
  const foods = await Food.find({ available: true, price: { $lte: budget } }).limit(50)
    .select("name description price dietaryTags ingredients");
  const ranked = foods.map((food) => {
    let score = previousNames.has(food.name) ? 3 : 0;
    for (const preference of preferences) {
      if (`${food.name} ${food.description} ${(food.dietaryTags || []).join(" ")}`.toLowerCase().includes(preference.toLowerCase())) score += 2;
    }
    return { food, score };
  }).sort((a, b) => b.score - a.score).slice(0, 10);
  return res.json({ success: true, recommendations: ranked.map(({ food }) => ({
    id: String(food._id), name: food.name, price: food.price, description: food.description
  })) });
});

export default router;
