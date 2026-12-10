import { Router } from "express";
import Subscription from "../models/Subscription.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();
const plans = [
  { id: "daily", name: "Daily", durationDays: 1, mealsPerDay: 1, price: 149, description: "A fresh homemade meal, every day." },
  { id: "weekly", name: "Weekly", durationDays: 7, mealsPerDay: 1, price: 899, description: "Seven nourishing meals for your week." },
  { id: "monthly", name: "Monthly", durationDays: 30, mealsPerDay: 1, price: 3299, description: "A full month of smart, satisfying meals." }
];

router.get("/plans", (req, res) => res.json({ plans }));
router.use(authenticate, requireRole("customer"));

router.get("/", async (req, res) => {
  const subscriptions = await Subscription.find({ user: req.user.id }).sort({ createdAt: -1 });
  return res.json({ subscriptions });
});

router.post("/", async (req, res) => {
  const plan = plans.find((item) => item.id === req.body.plan);
  if (!plan) return res.status(400).json({ message: "Choose a valid meal plan." });
  const startsAt = new Date();
  const endsAt = new Date(startsAt.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
  const subscription = await Subscription.create({
    user: req.user.id,
    plan: plan.id,
    mealsPerDay: plan.mealsPerDay,
    price: plan.price,
    startsAt,
    endsAt
  });
  return res.status(201).json({ subscription });
});

router.patch("/:id/cancel", async (req, res) => {
  const subscription = await Subscription.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id, status: "active" },
    { status: "cancelled" },
    { new: true }
  );
  if (!subscription) return res.status(404).json({ message: "Active subscription not found." });
  return res.json({ subscription });
});

export default router;
