/** Keep only digits from a phone-related string. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Normalize Russian phone to E.164-like `+7XXXXXXXXXX`.
 * Accepts input with/without +7, 8XXXXXXXXXX, or 10 national digits.
 */
export function normalizeRuPhone(input: string): string | null {
  let digits = digitsOnly(input);

  if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'))) {
    digits = digits.slice(1);
  }

  if (digits.length !== 10) {
    return null;
  }

  return `+7${digits}`;
}

/** Format national 10 digits as `+7 (999) 123-45-67`. */
export function formatRuPhoneMask(raw: string): string {
  let digits = digitsOnly(raw);

  if (digits.startsWith('7') || digits.startsWith('8')) {
    digits = digits.slice(1);
  }

  digits = digits.slice(0, 10);

  const a = digits.slice(0, 3);
  const b = digits.slice(3, 6);
  const c = digits.slice(6, 8);
  const d = digits.slice(8, 10);

  let result = '+7';
  if (a) result += ` (${a}`;
  if (a.length === 3) result += ')';
  if (b) result += ` ${b}`;
  if (c) result += `-${c}`;
  if (d) result += `-${d}`;
  return result;
}

export function isValidRuPhone(input: string): boolean {
  return normalizeRuPhone(input) !== null;
}
