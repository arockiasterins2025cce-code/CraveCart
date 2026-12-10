import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  ip: { type: String, maxlength: 45 },
  userAgent: { type: String, maxlength: 500 }
}, { timestamps: true });

export default mongoose.model("Session", sessionSchema);
