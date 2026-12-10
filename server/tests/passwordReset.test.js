import test from "node:test";
import assert from "node:assert/strict";
import { createPasswordResetToken, hashPasswordResetToken, PASSWORD_RESET_TTL_MS } from "../utils/passwordReset.js";

test("password reset tokens are random, hashed for storage, and expire after 30 minutes", () => {
  const startedAt = Date.now();
  const reset = createPasswordResetToken();

  assert.match(reset.token, /^[a-f0-9]{64}$/);
  assert.equal(reset.tokenHash, hashPasswordResetToken(reset.token));
  assert.notEqual(reset.tokenHash, reset.token);
  assert.ok(reset.expiresAt.getTime() >= startedAt + PASSWORD_RESET_TTL_MS);
  assert.ok(reset.expiresAt.getTime() <= Date.now() + PASSWORD_RESET_TTL_MS);
});
