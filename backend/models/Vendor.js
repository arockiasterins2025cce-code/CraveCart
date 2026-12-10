import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  displayName: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  businessAddress: { type: String, required: true, trim: true, maxlength: 300 },
  approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
  image: { type: String, default: "" },
  cloudinaryPublicId: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.model("Vendor", vendorSchema);
