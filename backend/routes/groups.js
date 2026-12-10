import { randomBytes } from "node:crypto";
import { Router } from "express";
import Food from "../models/Food.js";
import GroupOrder from "../models/GroupOrder.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { calculateOrderPricing } from "../utils/pricing.js";

const router = Router();
router.use(authenticate, requireRole("customer"));

function groupView(group) {
  const json = group.toObject();
  json.members = json.members.map((member) => ({
    ...member,
    total: member.selections.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }));
  json.total = json.members.reduce((sum, member) => sum + member.total, 0);
  return json;
}

router.get("/", async (req, res) => {
  const groups = await GroupOrder.find({ "members.user": req.user.id })
    .populate("creator", "name")
    .populate("members.user", "name")
    .sort({ updatedAt: -1 });
  return res.json({ groups: groups.map(groupView) });
});

router.post("/", async (req, res) => {
  const code = randomBytes(5).toString("hex").toUpperCase();
  const group = await GroupOrder.create({
    code,
    creator: req.user.id,
    members: [{ user: req.user.id, selections: [] }]
  });
  await group.populate("creator", "name");
  await group.populate("members.user", "name");
  return res.status(201).json({ group: groupView(group) });
});

router.post("/join", async (req, res) => {
  const code = typeof req.body.code === "string" ? req.body.code.trim().toUpperCase() : "";
  if (!/^[A-F0-9]{10}$/.test(code)) return res.status(400).json({ message: "Enter a valid 10-character group code." });
  const group = await GroupOrder.findOne({ code, status: "open" });
  if (!group) return res.status(404).json({ message: "Open group order not found." });
  if (!group.members.some((member) => String(member.user) === req.user.id)) {
    group.members.push({ user: req.user.id, selections: [] });
    await group.save();
  }
  await group.populate("creator", "name");
  await group.populate("members.user", "name");
  return res.json({ group: groupView(group) });
});

router.put("/:id/selections", async (req, res) => {
  if (!Array.isArray(req.body.items) || req.body.items.length > 30) {
    return res.status(400).json({ message: "Choose up to 30 dishes for your group order." });
  }
  const group = await GroupOrder.findOne({ _id: req.params.id, status: "open", "members.user": req.user.id });
  if (!group) return res.status(404).json({ message: "Open group order not found." });
  const requested = new Map();
  for (const item of req.body.items) {
    if (!item || typeof item.foodId !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      return res.status(400).json({ message: "Each selection needs a valid dish and quantity from 1 to 99." });
    }
    requested.set(item.foodId, item.quantity);
  }
  const foods = await Food.find({ _id: { $in: [...requested.keys()] }, available: true });
  if (foods.length !== requested.size) return res.status(400).json({ message: "One or more selected dishes are unavailable." });
  const member = group.members.find((entry) => String(entry.user) === req.user.id);
  member.selections = foods.map((food) => ({
    food: food._id,
    name: food.name,
    image: food.image,
    price: food.price,
    quantity: requested.get(String(food._id))
  }));
  await group.save();
  await group.populate("creator", "name");
  await group.populate("members.user", "name");
  return res.json({ group: groupView(group) });
});

router.post("/:id/place", async (req, res) => {
  const group = await GroupOrder.findOne({ _id: req.params.id, status: "open" });
  if (!group || String(group.creator) !== req.user.id) {
    return res.status(404).json({ message: "Only the creator of an open group can place it." });
  }
  const address = typeof req.body.address === "string" ? req.body.address.trim() : "";
  const paymentMethod = req.body.paymentMethod || "cash";
  if (address.length < 8 || address.length > 300) return res.status(400).json({ message: "Enter a delivery address between 8 and 300 characters." });
  if (!["cash", "card"].includes(paymentMethod)) return res.status(400).json({ message: "Choose cash or the demo card option." });
  const quantities = new Map();
  group.members.forEach((member) => member.selections.forEach((item) => {
    const id = String(item.food);
    quantities.set(id, (quantities.get(id) || 0) + item.quantity);
  }));
  if (!quantities.size) return res.status(400).json({ message: "Add at least one dish before placing this group order." });
  const foods = await Food.find({ _id: { $in: [...quantities.keys()] }, available: true });
  if (foods.length !== quantities.size) return res.status(400).json({ message: "One or more group selections are no longer available." });
  const items = foods.map((food) => ({
    food: food._id,
    name: food.name,
    image: food.image,
    price: food.price,
    quantity: quantities.get(String(food._id))
  }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found." });
  const order = await Order.create({
    user: user._id,
    items,
    address,
    paymentMethod,
    ...calculateOrderPricing(subtotal)
  });
  group.status = "placed";
  group.order = order._id;
  await group.save();
  user.address = address;
  await user.save();
  return res.status(201).json({ group: groupView(group), order });
});

export default router;
