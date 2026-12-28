import { normalizeBdPhone } from "./phone.ts";
import type { RequestStatus } from "./status.ts";

/**
 * Facebook / manual orders: work the admin receives outside the website
 * (Facebook, WhatsApp, offline) and records himself for separate
 * accounting. These fields are admin-only — the public order API never
 * accepts them, and the customer status lookup never returns them.
 */

export const MANUAL_SOURCES = ["facebook", "whatsapp", "offline", "other"] as const;
export type ManualSource = (typeof MANUAL_SOURCES)[number];
export type OrderSource = "website" | ManualSource;

export const SOURCE_LABELS_BN: Record<OrderSource, string> = {
  website: "ওয়েবসাইট থেকে",
  facebook: "Facebook থেকে",
  whatsapp: "WhatsApp থেকে",
  offline: "অফলাইন",
  other: "অন্যান্য",
};

export const PAYMENT_METHODS = ["bkash", "nagad", "cash", "bank", "other"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS_BN: Record<PaymentMethod, string> = {
  bkash: "bKash",
  nagad: "Nagad",
  cash: "ক্যাশ",
  bank: "ব্যাংক",
  other: "অন্যান্য",
};

export const PAYMENT_STATUSES = ["unpaid", "partial", "paid"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABELS_BN: Record<PaymentStatus, string> = {
  unpaid: "টাকা বাকি",
  partial: "আংশিক পাওয়া",
  paid: "সম্পূর্ণ পাওয়া",
};

export type ManualOrderFields = {
  source: ManualSource;
  totalAmount: number;
  advancePaid: number;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  /** ISO datetime the work must be delivered by. */
  deliveryAt: string;
};

export type ManualOrderInput = ManualOrderFields & {
  name: string;
  phone: string;
  whatsapp: string;
  serviceId: string;
  serviceTitle: string;
  note: string;
  status: RequestStatus;
};

export type ManualOrderValidation =
  | { ok: true; value: ManualOrderInput }
  | { ok: false; error: string };

const MAX_AMOUNT = 10_000_000;

function amount(value: unknown): number | null {
  const n =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : NaN;
  if (!Number.isFinite(n) || n < 0 || n > MAX_AMOUNT) return null;
  return Math.round(n * 100) / 100;
}

/** Due (বাকি) amount for a manual order; never negative. */
export function dueAmount(order: {
  totalAmount?: number;
  advancePaid?: number;
}): number {
  const total = order.totalAmount ?? 0;
  const advance = order.advancePaid ?? 0;
  return Math.max(0, Math.round((total - advance) * 100) / 100);
}

export function paymentStatusFor(total: number, advance: number): PaymentStatus {
  if (total > 0 && advance >= total) return "paid";
  if (advance > 0) return "partial";
  return "unpaid";
}

/** True for admin-recorded Facebook/manual orders (not website orders). */
export function isManualOrder(order: { source?: string }): boolean {
  return (
    order.source === "facebook" ||
    order.source === "whatsapp" ||
    order.source === "offline" ||
    order.source === "other"
  );
}

export type SourceFilter = "all" | "website" | "manual";

export function matchesSourceFilter(
  order: { source?: string },
  filter: SourceFilter
): boolean {
  if (filter === "all") return true;
  if (filter === "manual") return isManualOrder(order);
  return !isManualOrder(order);
}

export type ManualAccounting = {
  count: number;
  totalAmount: number;
  advancePaid: number;
  due: number;
  completedIncome: number;
};

/** Separate accounting summary for Facebook/manual orders only. */
export function manualAccounting(
  orders: {
    source?: string;
    status: string;
    totalAmount?: number;
    advancePaid?: number;
  }[]
): ManualAccounting {
  const manual = orders.filter(
    (o) => isManualOrder(o) && o.status !== "cancelled"
  );
  const sum = (pick: (o: (typeof manual)[number]) => number) =>
    Math.round(manual.reduce((acc, o) => acc + pick(o), 0) * 100) / 100;
  return {
    count: manual.length,
    totalAmount: sum((o) => o.totalAmount ?? 0),
    advancePaid: sum((o) => o.advancePaid ?? 0),
    due: sum((o) => dueAmount(o)),
    completedIncome: sum((o) =>
      o.status === "completed" ? (o.totalAmount ?? 0) : 0
    ),
  };
}

/**
 * Validate an admin manual-order payload. Phone is optional (Facebook
 * customers may not share one) but must be a valid BD mobile if given.
 * Delivery date+time is required; advance may not exceed the total.
 */
export function validateManualOrderPayload(
  body: Record<string, unknown>,
  knownServiceIds: readonly string[]
): ManualOrderValidation {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const source = str(body.source) || "facebook";
  if (!(MANUAL_SOURCES as readonly string[]).includes(source)) {
    return { ok: false, error: "অর্ডারের উৎস নির্বাচন করুন" };
  }

  const name = str(body.name);
  if (name.length < 2 || name.length > 100) {
    return { ok: false, error: "কাস্টমারের সঠিক নাম দিন (২–১০০ অক্ষর)" };
  }

  let phone = "";
  if (str(body.phone)) {
    const normalized = normalizeBdPhone(str(body.phone));
    if (!normalized) {
      return { ok: false, error: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)" };
    }
    phone = normalized;
  }
  let whatsapp = "";
  if (str(body.whatsapp)) {
    const normalized = normalizeBdPhone(str(body.whatsapp));
    if (!normalized) {
      return { ok: false, error: "WhatsApp নম্বরটি সঠিক নয় (01XXXXXXXXX)" };
    }
    whatsapp = normalized;
  }
  // One contact number is enough; mirror it so WhatsApp confirm works.
  if (!phone && whatsapp) phone = whatsapp;
  if (!whatsapp && phone) whatsapp = phone;

  const serviceId = str(body.serviceId);
  const serviceTitle = str(body.service);
  if (serviceId && serviceId !== "custom" && !knownServiceIds.includes(serviceId)) {
    return { ok: false, error: "সেবা নির্বাচন করুন" };
  }
  if (serviceTitle.length < 2 || serviceTitle.length > 200) {
    return { ok: false, error: "কাজের নাম লিখুন" };
  }

  const totalAmount = amount(body.totalAmount);
  if (totalAmount === null) {
    return { ok: false, error: "কাজের মোট টাকা সঠিকভাবে লিখুন" };
  }
  const advancePaid = amount(body.advancePaid ?? 0);
  if (advancePaid === null) {
    return { ok: false, error: "অগ্রিম পাওয়া টাকা সঠিকভাবে লিখুন" };
  }
  if (advancePaid > totalAmount) {
    return { ok: false, error: "অগ্রিম টাকা মোট টাকার বেশি হতে পারে না" };
  }

  const paymentMethodRaw = str(body.paymentMethod);
  if (
    paymentMethodRaw &&
    !(PAYMENT_METHODS as readonly string[]).includes(paymentMethodRaw)
  ) {
    return { ok: false, error: "পেমেন্ট মাধ্যম নির্বাচন করুন" };
  }

  const deliveryRaw = str(body.deliveryAt);
  const deliveryDate = deliveryRaw ? new Date(deliveryRaw) : null;
  if (!deliveryDate || Number.isNaN(deliveryDate.getTime())) {
    return { ok: false, error: "ডেলিভারির তারিখ ও সময় দিন" };
  }

  const statusRaw = str(body.status) || "in_processing";
  if (!["pending", "in_processing", "completed"].includes(statusRaw)) {
    return { ok: false, error: "স্ট্যাটাস নির্বাচন করুন" };
  }

  const note = str(body.note);
  if (note.length > 1000) {
    return { ok: false, error: "বিস্তারিত সর্বোচ্চ ১০০০ অক্ষর হতে পারে" };
  }

  return {
    ok: true,
    value: {
      source: source as ManualSource,
      name,
      phone,
      whatsapp,
      serviceId: serviceId === "custom" ? "" : serviceId,
      serviceTitle,
      note,
      totalAmount,
      advancePaid,
      paymentMethod: paymentMethodRaw
        ? (paymentMethodRaw as PaymentMethod)
        : undefined,
      paymentStatus: paymentStatusFor(totalAmount, advancePaid),
      deliveryAt: deliveryDate.toISOString(),
      status: statusRaw as RequestStatus,
    },
  };
}
