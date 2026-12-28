import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildCallMeBotUrl,
  buildOwnerNotificationMessage,
  buildTelegramRequest,
  buildWhatabotRequest,
  configuredNotificationChannels,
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

test("configured channels lists names only", () => {
  assert.deepEqual(configuredNotificationChannels({}), []);
  assert.deepEqual(
    configuredNotificationChannels({
      TELEGRAM_BOT_TOKEN: "t",
      TELEGRAM_CHAT_ID: "123",
      WHATABOT_API_KEY: "w",
      CALLMEBOT_API_KEY: "c",
    }),
    ["Telegram", "Whatabot WhatsApp", "CallMeBot WhatsApp"]
  );
  // Telegram needs both token and chat id
  assert.deepEqual(
    configuredNotificationChannels({ TELEGRAM_BOT_TOKEN: "t" }),
    []
  );
  assert.equal(
    whatsappNotificationConfigured({ WHATABOT_API_KEY: "w" }),
    true
  );
});

test("whatabot request: POST endpoint, JSON body, max 200 chars", () => {
  const req = buildWhatabotRequest(order, { WHATABOT_API_KEY: "wkey" });
  assert.ok(req);
  assert.equal(req.url, "https://api.whatabot.io/Whatsapp/RequestSendMessage");
  assert.equal(req.init.method, "POST");
  const body = JSON.parse(String(req.init.body));
  assert.equal(body.ApiKey, "wkey");
  assert.equal(body.Phone, "8801926801880");
  assert.ok(body.Text.length <= 200);
  assert.match(body.Text, /DH360-2612-ABC123/);
  assert.equal(buildWhatabotRequest(order, {}), null);
});

test("telegram request: bot sendMessage with chat id and text", () => {
  const req = buildTelegramRequest(order, {
    TELEGRAM_BOT_TOKEN: "123:abc",
    TELEGRAM_CHAT_ID: "999",
  });
  assert.ok(req);
  assert.equal(req.url, "https://api.telegram.org/bot123:abc/sendMessage");
  const body = JSON.parse(String(req.init.body));
  assert.equal(body.chat_id, "999");
  assert.match(body.text, /Notun order/);
  assert.equal(buildTelegramRequest(order, { TELEGRAM_BOT_TOKEN: "x" }), null);
});

test("all configured providers tried; one failure does not block others", async () => {
  const urls: string[] = [];
  const ok = await notifyOwnerNewOrder(
    order,
    async (url) => {
      urls.push(String(url));
      if (String(url).includes("telegram")) throw new Error("down");
      return new Response("ok");
    },
    {
      TELEGRAM_BOT_TOKEN: "t",
      TELEGRAM_CHAT_ID: "1",
      WHATABOT_API_KEY: "w",
      CALLMEBOT_API_KEY: "c",
    }
  );
  assert.equal(ok, true);
  assert.equal(urls.length, 3);
  assert.ok(urls.some((u) => u.includes("api.whatabot.io")));
  assert.ok(urls.some((u) => u.includes("api.callmebot.com")));
  assert.ok(urls.some((u) => u.includes("api.telegram.org")));
});

test("all providers failing still never throws, returns false", async () => {
  const ok = await notifyOwnerNewOrder(
    order,
    async () => {
      throw new Error("down");
    },
    { WHATABOT_API_KEY: "w", TELEGRAM_BOT_TOKEN: "t", TELEGRAM_CHAT_ID: "1" }
  );
  assert.equal(ok, false);
});

test("Pingwa request: bearer key, text body, no-op without env", async () => {
  const { buildPingwaRequest } = await import("../src/lib/notify-owner.ts");
  assert.equal(buildPingwaRequest(order, {}), null);
  const req = buildPingwaRequest(order, { PINGWA_API_KEY: "pkey" });
  assert.equal(req?.url, "https://pingwa.dev/v1/notify");
  assert.equal((req?.init.headers as Record<string,string>).Authorization, "Bearer pkey");
  assert.match(String(req?.init.body), /Notun order/);
  assert.deepEqual(configuredNotificationChannels({ PINGWA_API_KEY: "pkey" }), ["Pingwa WhatsApp"]);
  assert.equal(whatsappNotificationConfigured({ PINGWA_API_KEY: "pkey" }), true);
  // failure isolation: pingwa fetch throws, notify still resolves false, never throws
  const ok = await notifyOwnerNewOrder(order, async () => { throw new Error("down"); }, { PINGWA_API_KEY: "pkey" });
  assert.equal(ok, false);
});
