// Free instant notification to the OWNER on new website orders.
// Providers (all optional, env-gated, each independent):
//  1. Telegram Bot API (free, reliable) — TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
//  2. Whatabot WhatsApp API — WHATABOT_API_KEY
//     (https://whatabot.io/get-started/ — POST RequestSendMessage, max 200 chars)
//  3. Pingwa WhatsApp (official Meta Cloud API, free 30 msgs/month) — PINGWA_API_KEY
//     (https://pingwa.dev — POST /v1/notify, Bearer key)
//  4. CallMeBot WhatsApp personal-use API — CALLMEBOT_API_KEY
//     (https://www.callmebot.com/blog/free-api-whatsapp-messages/)
// Keys/tokens are secrets: server env only, never in code. Messages go only
// to the owner; keep them minimal (no documents / sensitive fields).
// Failure of any/all providers never fails the order.

export const OWNER_WHATSAPP_PHONE = "8801926801880";
const ADMIN_URL = "https://digitalhelp-360.vercel.app/admin";
const TIMEOUT_MS = 10000;

export interface OwnerNotificationOrder {
  service: string;
  name: string;
  phone: string;
  whatsapp?: string;
  reference?: string;
}

type Env = Record<string, string | undefined>;

export type NotificationChannel =
  | "Telegram"
  | "Whatabot WhatsApp"
  | "Pingwa WhatsApp"
  | "CallMeBot WhatsApp";

/** Names of configured channels only — never secret values. */
export function configuredNotificationChannels(
  env: Env = process.env
): NotificationChannel[] {
  const channels: NotificationChannel[] = [];
  if (env.TELEGRAM_BOT_TOKEN?.trim() && env.TELEGRAM_CHAT_ID?.trim()) {
    channels.push("Telegram");
  }
  if (env.WHATABOT_API_KEY?.trim()) channels.push("Whatabot WhatsApp");
  if (env.PINGWA_API_KEY?.trim()) channels.push("Pingwa WhatsApp");
  if (env.CALLMEBOT_API_KEY?.trim()) channels.push("CallMeBot WhatsApp");
  return channels;
}

export function notificationConfigured(env: Env = process.env): boolean {
  return configuredNotificationChannels(env).length > 0;
}

/** Back-compat: true when any WhatsApp channel is configured. */
export function whatsappNotificationConfigured(env: Env = process.env): boolean {
  return Boolean(
    env.WHATABOT_API_KEY?.trim() ||
      env.PINGWA_API_KEY?.trim() ||
      env.CALLMEBOT_API_KEY?.trim()
  );
}

export function buildOwnerNotificationMessage(
  order: OwnerNotificationOrder
): string {
  const contact = order.whatsapp?.trim() || order.phone;
  return [
    "🔔 Notun order! (Digital Help 360)",
    `Service: ${order.service}`,
    `Customer: ${order.name}`,
    `Phone/WhatsApp: ${contact}`,
    order.reference ? `Reference: ${order.reference}` : "",
    `Admin: ${ADMIN_URL}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function ownerPhone(env: Env, specific?: string): string {
  return (specific?.trim() || OWNER_WHATSAPP_PHONE).replace(/\D/g, "");
}

export function buildCallMeBotUrl(
  order: OwnerNotificationOrder,
  env: Env = process.env
): string | null {
  const apiKey = env.CALLMEBOT_API_KEY?.trim();
  if (!apiKey) return null;
  const phone = ownerPhone(env, env.CALLMEBOT_PHONE);
  const text = encodeURIComponent(buildOwnerNotificationMessage(order));
  return `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${text}&apikey=${encodeURIComponent(apiKey)}`;
}

export interface ProviderRequest {
  url: string;
  init: RequestInit;
}

/** Whatabot: POST https://api.whatabot.io/Whatsapp/RequestSendMessage
 *  JSON body { ApiKey, Text (max 200 chars), Phone (digits only) }. */
export function buildWhatabotRequest(
  order: OwnerNotificationOrder,
  env: Env = process.env
): ProviderRequest | null {
  const apiKey = env.WHATABOT_API_KEY?.trim();
  if (!apiKey) return null;
  const contact = order.whatsapp?.trim() || order.phone;
  const compact = [
    "🔔 Notun order!",
    order.service,
    order.name,
    contact,
    order.reference ?? "",
    ADMIN_URL,
  ]
    .filter(Boolean)
    .join(" | ")
    .slice(0, 200);
  return {
    url: "https://api.whatabot.io/Whatsapp/RequestSendMessage",
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Whatabot sits behind Cloudflare; a browser-like UA avoids 403/1010.
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36",
        Accept: "*/*",
      },
      body: JSON.stringify({
        ApiKey: apiKey,
        Text: compact,
        Phone: ownerPhone(env, env.WHATABOT_PHONE),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    },
  };
}


/** Pingwa: POST https://pingwa.dev/v1/notify, Bearer key, JSON { text }.
 *  Free tier 30 messages/month via official Meta WhatsApp Cloud API. */
export function buildPingwaRequest(
  order: OwnerNotificationOrder,
  env: Env = process.env
): ProviderRequest | null {
  const apiKey = env.PINGWA_API_KEY?.trim();
  if (!apiKey) return null;
  return {
    url: "https://pingwa.dev/v1/notify",
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ text: buildOwnerNotificationMessage(order) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    },
  };
}

/** Telegram Bot API: POST https://api.telegram.org/bot<token>/sendMessage */
export function buildTelegramRequest(
  order: OwnerNotificationOrder,
  env: Env = process.env
): ProviderRequest | null {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return null;
  return {
    url: `https://api.telegram.org/bot${token}/sendMessage`,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: buildOwnerNotificationMessage(order),
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    },
  };
}

async function sendOne(
  channel: NotificationChannel,
  request: ProviderRequest | null,
  fetchFn: typeof fetch
): Promise<boolean> {
  if (!request) return false;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetchFn(request.url, request.init);
      const body = (await res.text().catch(() => "")).slice(0, 200);
      if (res.ok) {
        console.log(`Owner notification sent (${channel}): ${res.status} ${body}`);
        return true;
      }
      console.error(
        `Owner notification rejected (${channel}): ${res.status} ${body}`
      );
      // Whatabot allows 1 call / 5s; retry once after quota window.
      if (res.status === 429 && attempt === 0) {
        await new Promise((r) => setTimeout(r, 6000));
        continue;
      }
      return false;
    } catch (err) {
      console.error(`Owner notification failed (${channel}):`, err);
      return false;
    }
  }
  return false;
}

/**
 * Best-effort: never throws. Tries every configured provider once,
 * independently. Returns true if at least one accepted. No-op (false)
 * when no provider env is set.
 */
export async function notifyOwnerNewOrder(
  order: OwnerNotificationOrder,
  fetchFn: typeof fetch = fetch,
  env: Env = process.env
): Promise<boolean> {
  const callMeBotUrl = buildCallMeBotUrl(order, env);
  const attempts: Promise<boolean>[] = [
    sendOne("Telegram", buildTelegramRequest(order, env), fetchFn),
    sendOne("Whatabot WhatsApp", buildWhatabotRequest(order, env), fetchFn),
    sendOne("Pingwa WhatsApp", buildPingwaRequest(order, env), fetchFn),
    sendOne(
      "CallMeBot WhatsApp",
      callMeBotUrl
        ? {
            url: callMeBotUrl,
            init: {
              method: "GET",
              signal: AbortSignal.timeout(TIMEOUT_MS),
            },
          }
        : null,
      fetchFn
    ),
  ];
  const results = await Promise.allSettled(attempts);
  return results.some((r) => r.status === "fulfilled" && r.value);
}
