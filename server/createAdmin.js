import dotenv from "dotenv";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import { connectDatabase } from "./config/db.js";
import User from "./models/User.js";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });
dotenv.config();

function getAdminConfig() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in server/.env.");
  }
  if (name.length < 2 || name.length > 80) {
    throw new Error("ADMIN_NAME must be between 2 and 80 characters.");
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL must be a valid email address no longer than 254 characters.");
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("ADMIN_PASSWORD must be no more than 72 UTF-8 bytes.");
  }
  const characterTypes = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password)
  ].filter(Boolean).length;
  if (password.length < 12 || characterTypes < 3) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters and include at least three of: lowercase, uppercase, number, and symbol.");
  }

  return { name, email, password };
}

function safeErrorMessage(error) {
  let message = error instanceof Error ? error.message : "Unknown error.";
  for (const secret of [process.env.ADMIN_PASSWORD, process.env.MONGODB_URI]) {
    if (secret) message = message.split(secret).join("[REDACTED]");
  }
  return message;
}

function isNullPhoneDuplicate(error) {
  return error?.code === 11000
    && (error.keyPattern?.phone === 1 || error.message?.includes("index: phone_1"))
    && (error.keyValue?.phone === null || error.message?.includes("phone: null"));
}

async function removeObsoletePhoneIndex(originalError) {
  const indexes = await User.collection.indexes();
  const phoneIndex = indexes.find((index) =>
    index.name === "phone_1"
    && index.unique === true
    && Object.keys(index.key).length === 1
    && index.key.phone === 1
  );
  if (!phoneIndex) throw originalError;

  await User.collection.dropIndex(phoneIndex.name);
  console.log("Removed obsolete unique phone_1 index; the User schema has no phone field.");
}

try {
  const { name, email, password } = getAdminConfig();
  await connectDatabase();

  const existingUser = await User.findOne({ email }).select("+loginAttempts +lockoutUntil");
  if (existingUser) {
    existingUser.role = "admin";
    existingUser.password = password;
    existingUser.loginAttempts = 0;
    existingUser.lockoutUntil = undefined;
    await existingUser.save();
    console.log("Existing account promoted to admin, password updated, and login lockout cleared.");
  } else {
    const admin = { name, email, password, role: "admin" };
    try {
      await User.create(admin);
    } catch (error) {
      if (!isNullPhoneDuplicate(error)) throw error;
      await removeObsoletePhoneIndex(error);
      await User.create(admin);
    }
    console.log("Admin account created.");
  }
} catch (error) {
  console.error(`Admin initialization failed: ${safeErrorMessage(error)}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
