/** Lightweight email check (same rules as login). */
export function isValidEmailShape(value: string): boolean {
  const at = value.indexOf("@");
  if (at <= 0) return false;
  const domain = value.slice(at + 1);
  return domain.includes(".");
}
