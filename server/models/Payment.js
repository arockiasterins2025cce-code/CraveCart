import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  amount: { type: Number, required: true, min: 0 },
  method: { type: String, enum: ["cash", "card", "mock_card"], required: true },
  status: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
  transactionRef: { type: String, maxlength: 100 }
}, { timestamps: true });

export default mongoose.model("Payment", paymentSchema);
