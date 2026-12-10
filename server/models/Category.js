import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 40 },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    emoji: { type: String, default: "🍽️", maxlength: 12 }
  },
  { timestamps: true }
);

export default mongoose.model("Category", categorySchema);
