export function normalizeFullName(input: string): string {
  return String(input || "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isValidFullName(input: string): boolean {
  const value = normalizeFullName(input);
  if (value.length < 2 || value.length > 60) return false;
  return /^[A-Za-z][A-Za-z .'-]*[A-Za-z.]$/.test(value);
}

export function fullNameValidationMessage(fieldLabel = "Full name"): string {
  return `${fieldLabel} must be 2-60 characters and contain only letters, spaces, apostrophe ('), dot (.) or hyphen (-).`;
}
