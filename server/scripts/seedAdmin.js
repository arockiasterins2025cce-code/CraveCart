import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { connectDatabase } from "../config/db.js";
import User from "../models/User.js";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });
dotenv.config();

try {
  await connectDatabase();
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!name || !email || !password) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, and an ADMIN_PASSWORD.");
  }
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== "admin") throw new Error("That email already belongs to a customer account.");
    console.log("Admin account already exists.");
  } else {
    await User.create({ name, email, password, role: "admin" });
    console.log(`Created admin account for ${email}.`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  const mongoose = await import("mongoose");
  await mongoose.default.disconnect();
}
