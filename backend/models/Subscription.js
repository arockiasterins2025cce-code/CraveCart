import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    plan: { type: String, enum: ["daily", "weekly", "monthly"], required: true },
    mealsPerDay: { type: Number, min: 1, max: 3, required: true },
    price: { type: Number, required: true, min: 0 },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    status: { type: String, enum: ["active", "cancelled", "completed"], default: "active" }
  },
  { timestamps: true }
);

export default mongoose.model("Subscription", subscriptionSchema);
