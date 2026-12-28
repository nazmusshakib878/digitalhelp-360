import { normalizeBdPhone } from "./phone.ts";

/**
 * Shared order-form definitions + validation (client and server).
 * Pure module: no server-only imports, unit-tested in tests/order.test.ts.
 */

export const HIGHLIGHT_SERVICE_IDS = [
  "cv-resume",
  "bdjobs-account",
  "linkedin-profile",
  "nu-admission",
] as const;

export type HighlightServiceId = (typeof HIGHLIGHT_SERVICE_IDS)[number];

export function isHighlightService(id: string): id is HighlightServiceId {
  return (HIGHLIGHT_SERVICE_IDS as readonly string[]).includes(id);
}

/* ---------------- document upload limits ---------------- */

export const MAX_FILES = 20;
export const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB per file
export const MAX_TOTAL_BYTES = 100 * 1024 * 1024; // 100 MB total
export const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
] as const;
export const ALLOWED_FILE_EXTENSIONS = [
  ".pdf", ".jpg", ".jpeg", ".png", ".webp",
  ".doc", ".docx", ".xls", ".xlsx", ".txt",
];
export const FILE_TYPE_BY_EXTENSION: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".txt": "text/plain",
};
export const ACCEPT_FILE_TYPES =
  ".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.txt," +
  ALLOWED_FILE_TYPES.join(",");

/** Content type for a file name, or null when the type is not allowed. */
export function fileContentType(name: string): string | null {
  const lower = name.toLowerCase();
  for (const [ext, type] of Object.entries(FILE_TYPE_BY_EXTENSION)) {
    if (lower.endsWith(ext)) return type;
  }
  return null;
}

/** Direct-to-Blob upload pathname: documents/tmp-<uuid>/<uuid>-<file> */
const UPLOAD_PATH_RE =
  /^documents\/tmp-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/.+$/i;
export function isValidUploadPathname(pathname: string): boolean {
  return (
    pathname.length <= 500 &&
    !pathname.includes("..") &&
    UPLOAD_PATH_RE.test(pathname) &&
    fileContentType(pathname) !== null
  );
}

export type DocumentRef = {
  name: string;
  size: number;
  type: string;
  pathname: string;
};

/** Validate document refs sent after direct-to-Blob upload. */
export function validateDocumentRefs(
  refs: unknown
): { ok: true; value: DocumentRef[] } | { ok: false; error: string } {
  if (refs === undefined || refs === null) return { ok: true, value: [] };
  if (!Array.isArray(refs)) return { ok: false, error: "ডকুমেন্ট তথ্য সঠিক নয়" };
  const value: DocumentRef[] = [];
  for (const raw of refs) {
    if (!raw || typeof raw !== "object") {
      return { ok: false, error: "ডকুমেন্ট তথ্য সঠিক নয়" };
    }
    const r = raw as Record<string, unknown>;
    const name = typeof r.name === "string" ? r.name.trim() : "";
    const size = typeof r.size === "number" ? r.size : NaN;
    const pathname = typeof r.pathname === "string" ? r.pathname : "";
    const type = fileContentType(name) ?? "";
    if (!name || name.length > 200 || !Number.isFinite(size) || !isValidUploadPathname(pathname)) {
      return { ok: false, error: "ডকুমেন্ট তথ্য সঠিক নয়" };
    }
    value.push({ name, size, type, pathname });
  }
  const err = validateFiles(value);
  if (err) return { ok: false, error: err };
  return { ok: true, value };
}

export type DocumentMeta = {
  name: string;
  size: number;
  type: string;
  /** True only when the file really reached server storage. */
  uploaded: boolean;
  /** Private storage path (server-side only; never a public URL). */
  storagePath?: string;
  /** Short-lived signed URL, added by the admin API only. */
  signedUrl?: string;
};

export type FileLike = { name: string; size: number; type: string };

/** Returns a Bengali error message, or null when the file set is valid. */
export function validateFiles(files: FileLike[]): string | null {
  if (files.length > MAX_FILES) {
    return `সর্বোচ্চ ${MAX_FILES}টি ফাইল দেওয়া যাবে`;
  }
  let total = 0;
  for (const file of files) {
    const lower = file.name.toLowerCase();
    const extOk = ALLOWED_FILE_EXTENSIONS.some((ext) => lower.endsWith(ext));
    const typeOk =
      !file.type ||
      (ALLOWED_FILE_TYPES as readonly string[]).includes(file.type);
    if (!extOk || !typeOk) {
      return `“${file.name}” গ্রহণযোগ্য নয় — শুধু PDF, JPG, PNG, WEBP, DOC, DOCX, XLS, XLSX বা TXT ফাইল দিন`;
    }
    if (file.size <= 0) {
      return `“${file.name}” খালি ফাইল — সঠিক ফাইল দিন`;
    }
    if (file.size > MAX_FILE_BYTES) {
      return `“${file.name}” 25 MB-এর বেশি — ছোট ফাইল দিন`;
    }
    total += file.size;
  }
  if (total > MAX_TOTAL_BYTES) {
    return "সব ফাইল মিলিয়ে সর্বোচ্চ 100 MB হতে পারবে";
  }
  return null;
}

/* ---------------- service-specific fields ---------------- */

export type OrderFieldDef = {
  key: string;
  labelBn: string;
  labelEn: string;
  placeholderBn?: string;
  multiline?: boolean;
  maxLength: number;
};

/**
 * Extra information collected per service. Anything not listed here is
 * dropped server-side (allowlist). Passwords are NEVER collected.
 */
export const SERVICE_FIELDS: Record<string, OrderFieldDef[]> = {
  "cv-resume": [
    { key: "targetJob", labelBn: "কোন পদের জন্য সিভি?", labelEn: "Target job / role", placeholderBn: "যেমন: ব্যাংক অফিসার, সফটওয়্যার ডেভেলপার", maxLength: 200 },
    { key: "education", labelBn: "শিক্ষাগত যোগ্যতা", labelEn: "Education", placeholderBn: "ডিগ্রি, প্রতিষ্ঠান, পাসের বছর, ফলাফল", multiline: true, maxLength: 1000 },
    { key: "experience", labelBn: "কাজের অভিজ্ঞতা (থাকলে)", labelEn: "Work experience (if any)", placeholderBn: "প্রতিষ্ঠান, পদ, সময়কাল, দায়িত্ব", multiline: true, maxLength: 1000 },
    { key: "skills", labelBn: "দক্ষতা ও প্রশিক্ষণ", labelEn: "Skills & training", placeholderBn: "কম্পিউটার, ভাষা, কোর্স ইত্যাদি", multiline: true, maxLength: 600 },
  ],
  "bdjobs-account": [
    { key: "accountContact", labelBn: "Bdjobs অ্যাকাউন্টের ইমেইল/মোবাইল", labelEn: "Bdjobs account email/mobile", placeholderBn: "যে ইমেইল/নম্বর দিয়ে অ্যাকাউন্ট খোলা (পাসওয়ার্ড নয়)", maxLength: 200 },
    { key: "targetCategory", labelBn: "কোন ধরনের চাকরি খুঁজছেন?", labelEn: "Target job category", placeholderBn: "যেমন: ব্যাংক, আইটি, অ্যাকাউন্টস, মার্কেটিং", maxLength: 200 },
    { key: "education", labelBn: "শিক্ষাগত যোগ্যতা", labelEn: "Education", multiline: true, maxLength: 1000 },
    { key: "experience", labelBn: "কাজের অভিজ্ঞতা (থাকলে)", labelEn: "Work experience (if any)", multiline: true, maxLength: 1000 },
  ],
  "linkedin-profile": [
    { key: "profileUrl", labelBn: "LinkedIn প্রোফাইল লিংক (থাকলে)", labelEn: "LinkedIn profile URL (if any)", placeholderBn: "linkedin.com/in/… (পাসওয়ার্ড নয়)", maxLength: 300 },
    { key: "targetRole", labelBn: "কোন পদের জন্য প্রোফাইল সাজাতে চান?", labelEn: "Target role", placeholderBn: "যেমন: ডিজিটাল মার্কেটার, সফটওয়্যার ইঞ্জিনিয়ার", maxLength: 200 },
    { key: "education", labelBn: "শিক্ষাগত যোগ্যতা", labelEn: "Education", multiline: true, maxLength: 1000 },
    { key: "experience", labelBn: "কাজের অভিজ্ঞতা (থাকলে)", labelEn: "Work experience (if any)", multiline: true, maxLength: 1000 },
  ],
  "bdjobs-linkedin": [
    { key: "accountContact", labelBn: "অ্যাকাউন্টের ইমেইল/মোবাইল বা প্রোফাইল লিংক", labelEn: "Account email/mobile or profile URL", placeholderBn: "পাসওয়ার্ড দেবেন না", maxLength: 300 },
    { key: "targetCategory", labelBn: "কোন ধরনের চাকরি/পদ খুঁজছেন?", labelEn: "Target job category / role", maxLength: 200 },
    { key: "education", labelBn: "শিক্ষাগত যোগ্যতা", labelEn: "Education", multiline: true, maxLength: 1000 },
    { key: "experience", labelBn: "কাজের অভিজ্ঞতা (থাকলে)", labelEn: "Work experience (if any)", multiline: true, maxLength: 1000 },
  ],
  "nu-admission": [
    { key: "sscInfo", labelBn: "SSC তথ্য (রোল, রেজিস্ট্রেশন, বোর্ড, বছর, GPA)", labelEn: "SSC info (roll, registration, board, year, GPA)", placeholderBn: "যেমন: রোল …, রেজি …, বোর্ড …, ২০২২, GPA 5.00", multiline: true, maxLength: 500 },
    { key: "hscInfo", labelBn: "HSC তথ্য (রোল, রেজিস্ট্রেশন, বোর্ড, বছর, GPA)", labelEn: "HSC info (roll, registration, board, year, GPA)", placeholderBn: "যেমন: রোল …, রেজি …, বোর্ড …, ২০২৪, GPA 4.50", multiline: true, maxLength: 500 },
    { key: "collegeChoices", labelBn: "পছন্দের কলেজ ও বিষয়", labelEn: "College & subject choices", placeholderBn: "ক্রমানুসারে কলেজ ও বিষয়ের নাম লিখুন", multiline: true, maxLength: 1000 },
    { key: "programme", labelBn: "কোন কোর্সে আবেদন? (অনার্স/ডিগ্রি/মাস্টার্স)", labelEn: "Programme (Honours/Degree/Masters)", maxLength: 100 },
  ],
};

export const GENERIC_FIELDS: OrderFieldDef[] = [
  { key: "details", labelBn: "আপনার প্রয়োজন বিস্তারিত লিখুন", labelEn: "Describe what you need", multiline: true, maxLength: 1500 },
];

export function fieldsForService(serviceId: string): OrderFieldDef[] {
  return SERVICE_FIELDS[serviceId] ?? GENERIC_FIELDS;
}

/** Labels for admin display, keyed by field key. */
export const FIELD_LABELS_BN: Record<string, string> = Object.fromEntries(
  [...Object.values(SERVICE_FIELDS).flat(), ...GENERIC_FIELDS].map((f) => [
    f.key,
    f.labelBn,
  ])
);

/* ---------------- payload validation ---------------- */

export type OrderInput = {
  serviceId: string;
  serviceTitle: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  note: string;
  deadline: string;
  extraFields: Record<string, string>;
};

export type OrderValidation =
  | { ok: true; value: OrderInput }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validate a structured order payload. `knownServiceIds` is the catalogue;
 * legacy lead-form posts (service title only, no serviceId) stay valid.
 */
export function validateOrderPayload(
  body: Record<string, unknown>,
  knownServiceIds: readonly string[]
): OrderValidation {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const name = str(body.name);
  if (name.length < 2 || name.length > 100) {
    return { ok: false, error: "সঠিক নাম দিন (২–১০০ অক্ষর)" };
  }
  const phone = normalizeBdPhone(str(body.phone));
  if (!phone) {
    return {
      ok: false,
      error: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)",
    };
  }

  let whatsapp = "";
  if (str(body.whatsapp)) {
    const normalized = normalizeBdPhone(str(body.whatsapp));
    if (!normalized) {
      return {
        ok: false,
        error: "WhatsApp নম্বরটি সঠিক বাংলাদেশি মোবাইল নম্বর নয় (01XXXXXXXXX)",
      };
    }
    whatsapp = normalized;
  }

  const email = str(body.email);
  if (email && (email.length > 200 || !EMAIL_RE.test(email))) {
    return { ok: false, error: "সঠিক ইমেইল ঠিকানা দিন" };
  }

  const serviceId = str(body.serviceId);
  const serviceTitle = str(body.service);
  if (serviceId && !knownServiceIds.includes(serviceId)) {
    return { ok: false, error: "সেবা নির্বাচন করুন" };
  }
  if (!serviceId && (!serviceTitle || serviceTitle.length > 200)) {
    return { ok: false, error: "সেবা নির্বাচন করুন" };
  }
  if (serviceTitle.length > 200) {
    return { ok: false, error: "সেবা নির্বাচন করুন" };
  }

  const note = str(body.note);
  if (note.length > 1000) {
    return { ok: false, error: "বিস্তারিত সর্বোচ্চ ১০০০ অক্ষর হতে পারে" };
  }
  const deadline = str(body.deadline);
  if (deadline.length > 100) {
    return { ok: false, error: "সময়সীমা সংক্ষেপে লিখুন" };
  }

  // Extra fields: allowlist per service, string values, size-capped.
  // Unknown keys (including anything password-like) are dropped.
  const extraFields: Record<string, string> = {};
  const rawExtra =
    body.extraFields && typeof body.extraFields === "object"
      ? (body.extraFields as Record<string, unknown>)
      : {};
  for (const def of fieldsForService(serviceId)) {
    const value = str(rawExtra[def.key]);
    if (!value) continue;
    if (value.length > def.maxLength) {
      return {
        ok: false,
        error: `“${def.labelBn}” সর্বোচ্চ ${def.maxLength} অক্ষর হতে পারে`,
      };
    }
    extraFields[def.key] = value;
  }

  return {
    ok: true,
    value: {
      serviceId,
      serviceTitle,
      name,
      phone,
      whatsapp,
      email,
      note,
      deadline,
      extraFields,
    },
  };
}

/** Human-friendly order reference, e.g. DH360-2607-K8QX2M. */
export function makeOrderReference(now: Date, random: string): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const suffix = random
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6)
    .padEnd(6, "0");
  return `DH360-${yy}${mm}-${suffix}`;
}

export const SUPPORT_WHATSAPP = "8801926801880";
export const SUPPORT_PHONE_DISPLAY = "01926801880";

export function whatsappLink(message: string, number = SUPPORT_WHATSAPP) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * The CUSTOMER's WhatsApp number for admin confirm/status messages:
 * the order's WhatsApp field if present, else its mobile field,
 * normalized to 01XXXXXXXXX. Returns null when missing/invalid.
 * NEVER falls back to the owner's support number — a confirm message
 * must go to whoever placed the order, not to the business.
 */
export function customerWhatsAppNumber(order: {
  phone?: string;
  whatsapp?: string;
}): string | null {
  return (
    normalizeBdPhone(order.whatsapp ?? "") ??
    normalizeBdPhone(order.phone ?? "")
  );
}

/** wa.me link to the customer, or null when their number is invalid. */
export function customerWhatsAppLink(
  order: { phone?: string; whatsapp?: string },
  message: string
): string | null {
  const number = customerWhatsAppNumber(order);
  if (!number) return null;
  return `https://wa.me/88${number}?text=${encodeURIComponent(message)}`;
}

export type WhatsAppOrderDetails = {
  reference?: string;
  service: string;
  serviceId?: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  deadline?: string;
  note?: string;
  extraFields?: Record<string, string>;
  documentNames?: string[];
};

/**
 * Full Bengali order message sent to the owner's WhatsApp
 * (01926801880) when server storage is not configured, so the order
 * reaches the owner instead of being lost. Never includes passwords —
 * extraFields are already allowlisted server-side.
 */
export function orderWhatsAppMessageBn(order: WhatsAppOrderDetails): string {
  const lines: string[] = [
    "আসসালামু আলাইকুম, Digital Help 360-তে নতুন অর্ডার।",
    order.reference
      ? `অর্ডার রেফারেন্স: ${order.reference}`
      : "অর্ডার রেফারেন্স: নতুন অর্ডার",
    `সেবা: ${order.service}`,
    `নাম: ${order.name}`,
    `মোবাইল: ${order.phone}`,
  ];
  if (order.whatsapp && order.whatsapp !== order.phone) {
    lines.push(`WhatsApp: ${order.whatsapp}`);
  }
  if (order.email) lines.push(`ইমেইল: ${order.email}`);
  const defs = order.serviceId ? fieldsForService(order.serviceId) : [];
  const seen = new Set<string>();
  for (const def of defs) {
    const value = order.extraFields?.[def.key]?.trim();
    if (value) {
      lines.push(`${def.labelBn}: ${value}`);
      seen.add(def.key);
    }
  }
  for (const [key, value] of Object.entries(order.extraFields ?? {})) {
    if (!seen.has(key) && value?.trim()) {
      lines.push(`${FIELD_LABELS_BN[key] ?? key}: ${value.trim()}`);
    }
  }
  if (order.deadline) lines.push(`কবে লাগবে: ${order.deadline}`);
  if (order.note) lines.push(`নোট: ${order.note}`);
  if (order.documentNames && order.documentNames.length > 0) {
    lines.push(
      `ডকুমেন্ট (${order.documentNames.length}টি): ${order.documentNames.join(", ")}`
    );
    lines.push(
      "ডকুমেন্টগুলো এই WhatsApp চ্যাটে অ্যাটাচ করে পাঠাচ্ছি, অনুগ্রহ করে দেখে নিন।"
    );
  }
  lines.push("অনুগ্রহ করে অর্ডারটি গ্রহণ করে কনফার্ম করুন। ধন্যবাদ।");
  return lines.join("\n");
}

/** Prefilled support message for general WhatsApp contact links. */
export function supportWhatsAppMessageBn(topic?: string): string {
  return topic
    ? `আসসালামু আলাইকুম, Digital Help 360 — “${topic}” সম্পর্কে জানতে চাই।`
    : "আসসালামু আলাইকুম, Digital Help 360 — একটি সেবা সম্পর্কে জানতে চাই।";
}

/** Bengali confirm message the admin sends after accepting an order. */
export function confirmMessageBn(order: {
  name: string;
  service: string;
  reference: string;
}): string {
  return (
    `আসসালামু আলাইকুম ${order.name}, Digital Help 360 থেকে বলছি। ` +
    `আপনার “${order.service}” অর্ডারটি আমরা গ্রহণ (Accept) করেছি এবং কাজ শুরু হচ্ছে। ` +
    `আপনার অর্ডার রেফারেন্স: ${order.reference}। ` +
    `কোনো তথ্য/ডকুমেন্ট বাকি থাকলে এই WhatsApp-এই পাঠিয়ে দিন। ধন্যবাদ।`
  );
}
