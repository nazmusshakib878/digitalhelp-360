import { test } from "node:test";
import assert from "node:assert/strict";
import {
  checkBotSignals,
  checkOrderHistory,
  isFakeName,
  isFakePhone,
} from "../src/lib/anti-fake.ts";

test("fake names and numbers detected", () => {
  assert.equal(isFakeName("test"), true);
  assert.equal(isFakeName("abc"), true);
  assert.equal(isFakeName("Rahim Uddin"), false);
  assert.equal(isFakeName("Test Order (Muse check)"), false);
  assert.equal(isFakePhone("01711111111"), true);
  assert.equal(isFakePhone("01712345678"), true);
  assert.equal(isFakePhone("01712345987"), false);
});

test("honeypot and too-fast submit blocked", () => {
  const now = new Date();
  assert.ok(checkBotSignals({ website: "spam" }, now));
  assert.ok(checkBotSignals({ formStartedAt: now.getTime() - 500 }, now));
  assert.equal(checkBotSignals({ formStartedAt: now.getTime() - 10000 }, now), null);
  assert.equal(checkBotSignals({}, now), null);
});

test("rate limit per number and duplicate pending blocked", () => {
  const now = new Date();
  const mk = (minsAgo: number, serviceId = "cv-resume", status = "completed") => ({
    whatsapp: "01712345987",
    serviceId,
    status,
    createdAt: new Date(now.getTime() - minsAgo * 60000).toISOString(),
    source: "website",
  });
  assert.ok(checkOrderHistory([mk(10), mk(20), mk(30)], "01712345987", "nu-admission", now));
  assert.ok(checkOrderHistory([mk(60 * 5, "cv-resume", "pending")], "01712345987", "cv-resume", now));
  assert.equal(checkOrderHistory([mk(60 * 5)], "01712345987", "cv-resume", now), null);
  assert.equal(checkOrderHistory([], "01712345987", "cv-resume", now), null);
});
