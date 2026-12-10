import mongoose from "mongoose";

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: (value) => Math.round(value * 100) === value * 100, message: "Price must have no more than two decimal places." }
    },
    image: { type: String, required: true, trim: true, match: /^https?:\/\/[^\s]+$/i },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    homemade: { type: Boolean, default: false, index: true },
    popular: { type: Boolean, default: false },
    available: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model("Food", foodSchema);
