import { test } from "node:test";
import assert from "node:assert/strict";
import {
  adminCredentialsFromEnv,
  createAdminSessionToken,
  credentialsMatch,
  sessionTokenFromCookieHeader,
  verifyAdminSessionToken,
} from "../src/lib/admin-session.ts";

// Obviously fake test-only credentials — real ones live in server env only.
const CREDS = { username: "test-admin", password: "test-password-not-real" };

test("credentials come from env, missing env means not configured", () => {
  assert.equal(adminCredentialsFromEnv({}), null);
  assert.equal(adminCredentialsFromEnv({ ADMIN_USERNAME: "x" }), null);
  assert.deepEqual(
    adminCredentialsFromEnv({
      ADMIN_USERNAME: " test-admin ",
      ADMIN_PASSWORD: "test-password-not-real",
    }),
    CREDS
  );
});

test("credentialsMatch accepts only the exact username and password", () => {
  assert.equal(credentialsMatch({ ...CREDS }, CREDS), true);
  assert.equal(
    credentialsMatch({ username: CREDS.username, password: "wrong" }, CREDS),
    false
  );
  assert.equal(
    credentialsMatch({ username: "someone-else", password: CREDS.password }, CREDS),
    false
  );
  assert.equal(credentialsMatch({ username: 1, password: null }, CREDS), false);
});

test("session token verifies, expires, and rejects tampering", () => {
  const now = 1_700_000_000;
  const token = createAdminSessionToken(CREDS, {}, now);
  assert.equal(verifyAdminSessionToken(token, CREDS, {}, now + 60), true);
  // Expired (7 day lifetime).
  assert.equal(
    verifyAdminSessionToken(token, CREDS, {}, now + 8 * 24 * 60 * 60),
    false
  );
  // Tampered signature / payload.
  assert.equal(verifyAdminSessionToken(`${token}x`, CREDS, {}, now), false);
  assert.equal(verifyAdminSessionToken("garbage", CREDS, {}, now), false);
  assert.equal(verifyAdminSessionToken(null, CREDS, {}, now), false);
  // Password change invalidates sessions (secret derives from credentials).
  assert.equal(
    verifyAdminSessionToken(
      token,
      { username: CREDS.username, password: "changed-password" },
      {},
      now
    ),
    false
  );
  // Not configured -> never verifies.
  assert.equal(verifyAdminSessionToken(token, null, {}, now), false);
});

test("session token is read from the cookie header", () => {
  assert.equal(
    sessionTokenFromCookieHeader("other=1; dh360_admin_session=abc.def; x=2"),
    "abc.def"
  );
  assert.equal(sessionTokenFromCookieHeader("other=1"), null);
  assert.equal(sessionTokenFromCookieHeader(null), null);
});
