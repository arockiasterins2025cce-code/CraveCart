import { Router } from "express";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(authenticate, requireRole("vendor"));

router.get("/overview", async (req, res) => {
  const foodIds = await Food.find({ vendor: req.user.id }).distinct("_id");
  const orders = await Order.find({ "items.food": { $in: foodIds } });
  const revenue = orders.reduce((sum, order) => {
    if (order.status === "Cancelled") return sum;
    const vendorItems = order.items.filter((item) => foodIds.some((id) => String(id) === String(item.food)));
    return sum + vendorItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }, 0);
  return res.json({
    overview: {
      foods: foodIds.length,
      orders: orders.length,
      revenue: Number(revenue.toFixed(2)),
      pendingOrders: orders.filter((order) => order.status === "Pending").length
    }
  });
});

export default router;
