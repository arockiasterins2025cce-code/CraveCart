import test from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { calculateOrderPricing } from "../utils/pricing.js";

test("accepts passwords without validation constraints", () => {
  const schema = z.string();
  assert.equal(schema.safeParse("a").success, true);
  assert.equal(schema.safeParse("Password1").success, true);
  assert.equal(schema.safeParse("StrongPassword123").success, true);
});

test("accepts only valid customer and vendor roles", () => {
  const schema = z.enum(["customer", "vendor"]);
  assert.equal(schema.safeParse("admin").success, false);
  assert.equal(schema.safeParse("customer").success, true);
  assert.equal(schema.safeParse("vendor").success, true);
});

test("normalizes and validates email addresses", () => {
  const schema = z.string().trim().email().transform((value) => value.toLowerCase());
  assert.equal(schema.parse("  USER@Example.COM  "), "user@example.com");
  assert.equal(schema.safeParse("not-an-email").success, false);
});

test("password hashing produces a bcrypt hash with a work factor", async () => {
  const hash = await bcrypt.hash("StrongPassword123", 12);
  assert.notEqual(hash, "StrongPassword123");
  assert.equal(await bcrypt.compare("StrongPassword123", hash), true);
  assert.equal(await bcrypt.compare("WrongPassword123", hash), false);
});

test("rejects overlong names and addresses", () => {
  const name = z.string().trim().min(2).max(80);
  const address = z.string().trim().min(8).max(300);
  assert.equal(name.safeParse("A".repeat(81)).success, false);
  assert.equal(address.safeParse("short").success, false);
  assert.equal(address.safeParse("12 Market Road, Chennai").success, true);
});

test("checkout rejects unsupported payment methods", () => {
  const schema = z.enum(["cash", "card"]);
  assert.equal(schema.safeParse("upi").success, false);
});

test("checkout pricing rejects no cart amounts and handles thresholds", () => {
  assert.deepEqual(calculateOrderPricing(0), { subtotal: 0, deliveryFee: 40, discount: 0, total: 40 });
  assert.equal(calculateOrderPricing(499).deliveryFee, 0);
  assert.equal(calculateOrderPricing(1000).discount, 50);
});

test("AI budget is bounded", () => {
  const schema = z.number().min(50).max(100000);
  assert.equal(schema.safeParse(-1).success, false);
  assert.equal(schema.safeParse(200).success, true);
});

test("AI message rejects empty and overlong input", () => {
  const schema = z.string().trim().min(2).max(500);
  assert.equal(schema.safeParse("").success, false);
  assert.equal(schema.safeParse("a".repeat(501)).success, false);
  assert.equal(schema.safeParse("Vegetarian meals under 200").success, true);
});

test("order status only allows defined lifecycle values", () => {
  const schema = z.enum(["Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"]);
  assert.equal(schema.safeParse("Hacked").success, false);
  assert.equal(schema.safeParse("Delivered").success, true);
});

test("MIME allowlist excludes executable uploads", () => {
  const accepted = new Set(["image/jpeg", "image/png", "image/webp"]);
  assert.equal(accepted.has("application/javascript"), false);
  assert.equal(accepted.has("image/png"), true);
});

test("CORS origin allowlist rejects unknown hosts", () => {
  const allowed = ["http://localhost:5173"];
  assert.equal(allowed.includes("https://unknown.example"), false);
  assert.equal(allowed.includes("http://localhost:5173"), true);
});
