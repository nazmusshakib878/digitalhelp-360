import { test } from "node:test";
import assert from "node:assert/strict";
import {
  googleAuthConfigured,
  signCustomerSession,
  verifyCustomerSession,
} from "../src/lib/customer-auth.ts";

const ENV = {
  GOOGLE_CLIENT_ID: "test-client-id",
  GOOGLE_CLIENT_SECRET: "test-client-secret",
  AUTH_SECRET: "test-auth-secret-long-random",
};

test("google auth configured only when client id and secret exist", () => {
  assert.equal(googleAuthConfigured(ENV), true);
  assert.equal(googleAuthConfigured({}), false);
  assert.equal(googleAuthConfigured({ GOOGLE_CLIENT_ID: "x" }), false);
});

test("customer session signs, verifies, and rejects tampering/expiry", () => {
  const user = { name: "Test User", email: "user@example.com" };
  const token = signCustomerSession(user, ENV, new Date("2026-12-28T00:00:00Z"));
  assert.ok(token);
  assert.deepEqual(
    verifyCustomerSession(token, ENV, new Date("2026-12-29T00:00:00Z")),
    { ...user, picture: undefined }
  );
  assert.equal(
    verifyCustomerSession(token + "x", ENV, new Date("2026-12-29T00:00:00Z")),
    null
  );
  assert.equal(
    verifyCustomerSession(token, ENV, new Date("2027-03-01T00:00:00Z")),
    null
  );
  assert.equal(signCustomerSession(user, {}), null);
  assert.equal(verifyCustomerSession(token, {}), null);
});
