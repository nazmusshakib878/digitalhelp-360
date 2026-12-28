// Dates/times always in English digits/format (owner preference),
// even when the UI language is Bengali. Timezone: Asia/Dhaka.

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
});

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

/** e.g. "29 Dec 2026, 12:36 AM" */
export function formatDateTimeEnglish(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return dateTimeFormat
    .format(date)
    .replace(/\b(am|pm)\b/i, (m) => m.toUpperCase());
}

/** e.g. "29 Dec 2026" */
export function formatDateEnglish(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return dateFormat.format(date);
}
