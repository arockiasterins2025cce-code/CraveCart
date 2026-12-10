import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const cartItemSchema = new mongoose.Schema(
  {
    food: { type: mongoose.Schema.Types.ObjectId, ref: "Food", required: true },
    quantity: { type: Number, min: 1, max: 99, required: true }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["customer", "vendor", "admin"], default: "customer" },
    vendorApproved: { type: Boolean, default: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    loginAttempts: { type: Number, default: 0, select: false },
    lockoutUntil: { type: Date, select: false },
    address: { type: String, trim: true, maxlength: 300, default: "" },
    addresses: { type: [{ type: String, trim: true, maxlength: 300 }], default: [] },
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Food" }],
    cart: { type: [cartItemSchema], default: [] }
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model("User", userSchema);
