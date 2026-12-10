import test from "node:test";
import assert from "node:assert/strict";
import { calculateOrderPricing } from "../utils/pricing.js";

test("adds the standard delivery charge below the free-delivery threshold", () => {
  assert.deepEqual(calculateOrderPricing(450), {
    subtotal: 450,
    deliveryFee: 40,
    discount: 0,
    total: 490
  });
});

test("waives delivery at ₹499 and applies the smart basket discount at ₹1,000", () => {
  assert.deepEqual(calculateOrderPricing(499), {
    subtotal: 499,
    deliveryFee: 0,
    discount: 0,
    total: 499
  });
  assert.deepEqual(calculateOrderPricing(1000), {
    subtotal: 1000,
    deliveryFee: 0,
    discount: 50,
    total: 950
  });
});

