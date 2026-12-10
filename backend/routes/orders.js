import { Router } from "express";
import Order from "../models/Order.js";
import User from "../models/User.js";
import Food from "../models/Food.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { calculateOrderPricing } from "../utils/pricing.js";

const router = Router();
router.use(authenticate);

function vendorOrderView(order, vendorFoodIds) {
  const result = order.toObject();
  result.items = result.items.filter((item) => vendorFoodIds.has(String(item.food)));
  result.total = Number(result.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));
  delete result.address;
  delete result.paymentMethod;
  delete result.subtotal;
  delete result.deliveryFee;
  delete result.discount;
  if (result.user) result.user = { _id: result.user._id, name: result.user.name };
  return result;
}

router.post("/", requireRole("customer"), async (req, res) => {
  const address = typeof req.body.address === "string" ? req.body.address.trim() : "";
  const paymentMethod = req.body.paymentMethod;
  if (address.length < 8 || address.length > 300) return res.status(400).json({ message: "Enter a delivery address between 8 and 300 characters." });
  if (!["cash", "card"].includes(paymentMethod)) return res.status(400).json({ message: "Choose a valid payment method." });

  const user = await User.findById(req.user.id).populate("cart.food");
  if (!user) return res.status(404).json({ message: "Account not found." });
  const cartItems = user.cart.filter((item) => item.food?.available);
  if (!cartItems.length) return res.status(400).json({ message: "Your cart is empty." });
  const items = cartItems.map(({ food, quantity }) => ({
    food: food._id,
    name: food.name,
    image: food.image,
    price: food.price,
    quantity
  }));
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const pricing = calculateOrderPricing(subtotal);
  const order = await Order.create({
    user: user._id,
    items,
    address,
    paymentMethod,
    ...pricing
  });
  user.cart = [];
  user.address = address;
  await user.save();
  return res.status(201).json({ order });
});

router.get("/", async (req, res) => {
  let filter = req.user.role === "admin" ? {} : { user: req.user.id };
  let vendorFoodIds = null;
  if (req.user.role === "vendor") {
    vendorFoodIds = new Set((await Food.find({ vendor: req.user.id }).distinct("_id")).map(String));
    filter = { "items.food": { $in: [...vendorFoodIds] } };
  }
  const orders = await Order.find(filter)
    .populate("user", req.user.role === "admin" ? "name email" : "name")
    .sort({ createdAt: -1 });
  if (vendorFoodIds) return res.json({ orders: orders.map((order) => vendorOrderView(order, vendorFoodIds)) });
  return res.json({ orders });
});

router.get("/:id", async (req, res) => {
  let filter = req.user.role === "admin"
    ? { _id: req.params.id }
    : { _id: req.params.id, user: req.user.id };
  let vendorFoodIds = null;
  if (req.user.role === "vendor") {
    vendorFoodIds = new Set((await Food.find({ vendor: req.user.id }).distinct("_id")).map(String));
    filter = { _id: req.params.id, "items.food": { $in: [...vendorFoodIds] } };
  }
  const order = await Order.findOne(filter)
    .populate("user", req.user.role === "admin" ? "name email" : "name");
  if (!order) return res.status(404).json({ message: "Order not found." });
  return res.json({ order: vendorFoodIds ? vendorOrderView(order, vendorFoodIds) : order });
});

router.patch("/:id/status", async (req, res, next) => {
  if (req.user.role === "admin") return next();
  if (req.user.role !== "vendor") return res.status(403).json({ message: "Vendor or administrator access is required." });
  if (!req.user.vendorApproved) return res.status(403).json({ message: "Your vendor account must be approved before managing orders." });
  return requireRole("vendor")(req, res, next);
}, async (req, res) => {
  const allowed = ["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Choose a valid order status." });
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found." });
  if (req.user.role === "vendor") {
    const ownedFoods = new Set((await Food.find({ vendor: req.user.id }).distinct("_id")).map(String));
    if (!order.items.some((item) => ownedFoods.has(String(item.food)))) {
      return res.status(404).json({ message: "Order not found." });
    }
  }
  order.status = req.body.status;
  await order.save();
  if (req.app.locals.io) {
    req.app.locals.io.to(`user:${String(order.user)}`).emit("order-status-updated", {
      orderId: String(order._id),
      status: order.status
    });
  }
  await order.populate("user", req.user.role === "admin" ? "name email" : "name");
  if (req.user.role === "vendor") {
    const vendorFoodIds = new Set((await Food.find({ vendor: req.user.id }).distinct("_id")).map(String));
    return res.json({ order: vendorOrderView(order, vendorFoodIds) });
  }
  return res.json({ order });
});

export default router;
