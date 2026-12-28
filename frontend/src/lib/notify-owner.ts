// Free WhatsApp notification to the OWNER on new website orders, via
// CallMeBot personal-use API (https://www.callmebot.com/blog/free-api-whatsapp-messages/).
// Active only when CALLMEBOT_API_KEY is set in server env. The key is a
// secret: env only, never in code. Message goes only to the owner's own
// WhatsApp number; keep it minimal (no documents / sensitive fields).

export const OWNER_WHATSAPP_PHONE = "8801926801880";
const ADMIN_URL = "https://digitalhelp-360.vercel.app/admin";

export interface OwnerNotificationOrder {
  service: string;
  name: string;
  phone: string;
  whatsapp?: string;
  reference?: string;
}

export function whatsappNotificationConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return Boolean(env.CALLMEBOT_API_KEY?.trim());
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

export function buildCallMeBotUrl(
  order: OwnerNotificationOrder,
  env: Record<string, string | undefined> = process.env
): string | null {
  const apiKey = env.CALLMEBOT_API_KEY?.trim();
  if (!apiKey) return null;
  const phone = (env.CALLMEBOT_PHONE?.trim() || OWNER_WHATSAPP_PHONE).replace(
    /\D/g,
    ""
  );
  const text = encodeURIComponent(buildOwnerNotificationMessage(order));
  return `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${text}&apikey=${encodeURIComponent(apiKey)}`;
}

/**
 * Best-effort: never throws. Returns true only if CallMeBot accepted.
 * No-op (false) when CALLMEBOT_API_KEY is not set.
 */
export async function notifyOwnerNewOrder(
  order: OwnerNotificationOrder,
  fetchFn: typeof fetch = fetch,
  env: Record<string, string | undefined> = process.env
): Promise<boolean> {
  const url = buildCallMeBotUrl(order, env);
  if (!url) return false;
  try {
    const res = await fetchFn(url, {
      method: "GET",
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch (err) {
    console.error("WhatsApp owner notification failed:", err);
    return false;
  }
}
