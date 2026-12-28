/**
 * Anti-fake-order checks (pure, unit-tested). Server-side enforcement in
 * POST /api/requests; UI checks are only a convenience.
 */

const FAKE_NAMES = new Set([
  "test", "testing", "abc", "abcd", "xyz", "asdf", "qwerty", "name",
  "your name", "customer", "user", "admin", "demo", "sample", "fake",
  "none", "null", "na", "n/a", "xxx", "aaa", "111", "123",
]);

export function isFakeName(name: string): boolean {
  const clean = name.trim().toLowerCase();
  // Clearly labelled internal test orders stay possible.
  if (/^test order \(Muse/i.test(name.trim())) return false;
  if (FAKE_NAMES.has(clean)) return true;
  if (/^(.)\1+$/.test(clean.replace(/\s/g, ""))) return true; // aaaa, 1111
  if (!/[a-z\u0980-\u09FF]/i.test(clean)) return true; // no letters at all
  return false;
}

export function isFakePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "").slice(-11);
  if (digits.length !== 11) return true;
  const tail = digits.slice(3); // subscriber part
  if (/^(.)\1+$/.test(tail)) return true; // 11111111
  if ("0123456789".includes(tail) || "9876543210".includes(tail)) return true;
  if (tail === "12345678" || tail === "87654321") return true;
  if (/^(\d{2})\1+$/.test(tail) || /^(\d{4})\1$/.test(tail)) return true;
  return false;
}

export type OrderHistoryItem = {
  whatsapp?: string;
  phone?: string;
  service?: string;
  serviceId?: string;
  status?: string;
  createdAt?: string;
  source?: string;
};

export const MAX_ORDERS_PER_NUMBER_PER_HOUR = 3;

/** Returns Bengali error or null. Duplicate pending same number+service 24h. */
export function checkOrderHistory(
  history: OrderHistoryItem[],
  whatsapp: string,
  serviceKey: string,
  now: Date
): string | null {
  const mine = history.filter(
    (o) =>
      (o.whatsapp === whatsapp || o.phone === whatsapp) &&
      o.source !== "facebook" &&
      o.source !== "offline" &&
      o.source !== "other"
  );
  const hourAgo = now.getTime() - 60 * 60 * 1000;
  const lastHour = mine.filter(
    (o) => o.createdAt && new Date(o.createdAt).getTime() >= hourAgo
  );
  if (lastHour.length >= MAX_ORDERS_PER_NUMBER_PER_HOUR) {
    return "একই WhatsApp নম্বর থেকে অনেক অর্ডার এসেছে — কিছুক্ষণ পরে আবার চেষ্টা করুন, অথবা WhatsApp-এ message দিন";
  }
  const dayAgo = now.getTime() - 24 * 60 * 60 * 1000;
  const duplicate = mine.some(
    (o) =>
      (o.status === "pending" || o.status === "in_processing") &&
      (o.serviceId === serviceKey || o.service === serviceKey) &&
      o.createdAt &&
      new Date(o.createdAt).getTime() >= dayAgo
  );
  if (duplicate) {
    return "এই WhatsApp নম্বর থেকে এই সেবার অর্ডার ইতিমধ্যে আছে — আমরা contact করবো, নতুন করে অর্ডার লাগবে না";
  }
  return null;
}

/** Honeypot + too-fast submit (bot) check. Missing timestamp = old client, allowed. */
export function checkBotSignals(body: Record<string, unknown>, now: Date): string | null {
  if (typeof body.website === "string" && body.website.trim()) {
    return "অর্ডার পাঠানো যায়নি — আবার চেষ্টা করুন";
  }
  const started = typeof body.formStartedAt === "number" ? body.formStartedAt : null;
  if (started && now.getTime() - started < 2000) {
    return "অর্ডার পাঠানো যায়নি — একটু সময় নিয়ে আবার চেষ্টা করুন";
  }
  return null;
}
