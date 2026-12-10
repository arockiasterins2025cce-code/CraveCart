import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  action: { type: String, required: true, maxlength: 100, index: true },
  resourceType: { type: String, required: true, maxlength: 50 },
  resourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
  ip: { type: String, maxlength: 45 },
  success: { type: Boolean, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

auditLogSchema.index({ createdAt: -1 });
export default mongoose.model("AuditLog", auditLogSchema);
