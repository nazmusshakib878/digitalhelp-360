export function normalizeBdPhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-()]/g, "");
  const m = digits.match(/^(?:\+?880|0)(1[3-9]\d{8})$/);
  return m ? `0${m[1]}` : null;
}
export function isValidBdPhone(raw: string): boolean {
  return normalizeBdPhone(raw) !== null;
}
