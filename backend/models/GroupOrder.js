import mongoose from "mongoose";

const selectionSchema = new mongoose.Schema(
  {
    food: { type: mongoose.Schema.Types.ObjectId, ref: "Food", required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 99 }
  },
  { _id: false }
);

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    selections: { type: [selectionSchema], default: [] }
  },
  { _id: false }
);

const groupOrderSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, index: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: { type: [memberSchema], default: [] },
    status: { type: String, enum: ["open", "placed", "cancelled"], default: "open" },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null }
  },
  { timestamps: true }
);

export default mongoose.model("GroupOrder", groupOrderSchema);
