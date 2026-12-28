import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildCallMeBotUrl,
  buildOwnerNotificationMessage,
  notifyOwnerNewOrder,
  whatsappNotificationConfigured,
} from "../src/lib/notify-owner.ts";

const order = {
  service: "প্রফেশনাল সিভি ও রেজুমে",
  name: "Test Customer",
  phone: "01712345678",
  whatsapp: "01812345678",
  reference: "DH360-2612-ABC123",
};

test("message is concise and uses customer whatsapp", () => {
  const msg = buildOwnerNotificationMessage(order);
  assert.match(msg, /Notun order/);
  assert.match(msg, /01812345678/);
  assert.match(msg, /DH360-2612-ABC123/);
  assert.match(msg, /digitalhelp-360\.vercel\.app\/admin/);
});

test("no-op without API key", async () => {
  assert.equal(whatsappNotificationConfigured({}), false);
  assert.equal(buildCallMeBotUrl(order, {}), null);
  let called = false;
  const ok = await notifyOwnerNewOrder(
    order,
    async () => {
      called = true;
      return new Response("ok");
    },
    {}
  );
  assert.equal(ok, false);
  assert.equal(called, false);
});

test("calls CallMeBot with owner phone, encoded text, key from env", async () => {
  let seenUrl = "";
  const ok = await notifyOwnerNewOrder(
    order,
    async (url) => {
      seenUrl = String(url);
      return new Response("ok");
    },
    { CALLMEBOT_API_KEY: "test-key" }
  );
  assert.equal(ok, true);
  assert.match(seenUrl, /^https:\/\/api\.callmebot\.com\/whatsapp\.php\?/);
  assert.match(seenUrl, /phone=8801926801880/);
  assert.match(seenUrl, /apikey=test-key/);
  assert.match(seenUrl, /text=.*DH360-2612-ABC123/);
  assert.doesNotMatch(seenUrl, / /, "text must be URL-encoded");
});

test("notify failure never throws", async () => {
  const ok = await notifyOwnerNewOrder(
    order,
    async () => {
      throw new Error("network down");
    },
    { CALLMEBOT_API_KEY: "test-key" }
  );
  assert.equal(ok, false);
});
