import { Router } from "express";
import User from "../models/User.js";
import Food from "../models/Food.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/", async (req, res) => {
  const user = await User.findById(req.user.id)
    .select("name email role vendorApproved address addresses favorites")
    .populate("favorites", "name description price image category available")
    .populate({ path: "favorites", populate: { path: "category", select: "name slug emoji" } });
  if (!user) return res.status(404).json({ message: "Account not found." });
  return res.json({ user });
});

router.patch("/", async (req, res) => {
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
    if (address) updates.addresses = [address, ...((req.user.addresses || []).filter((item) => item !== address))].slice(0, 5);
  }
  if (!Object.keys(updates).length) return res.status(400).json({ message: "Provide a name or address to update." });
  const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true, runValidators: true })
    .select("name email role vendorApproved address addresses");
  return res.json({ user });
});

router.post("/favorites/:foodId", async (req, res) => {
  const food = await Food.findOne({ _id: req.params.foodId, available: true }).select("_id");
  if (!food) return res.status(404).json({ message: "Dish not found." });
  await User.updateOne({ _id: req.user.id }, { $addToSet: { favorites: food._id } });
  return res.status(200).json({ message: "Dish added to favorites." });
});

router.delete("/favorites/:foodId", async (req, res) => {
  await User.updateOne({ _id: req.user.id }, { $pull: { favorites: req.params.foodId } });
  return res.json({ message: "Dish removed from favorites." });
});

export default router;
