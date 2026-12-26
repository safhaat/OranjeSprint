// Small text helpers.
const ARABIC_SCRIPT = /[\u0600-\u06FF]/;

/** True when the text contains Arabic script. Old cached lessons and cards may still have Arabic hints. */
export function hasArabic(text: string | null | undefined): boolean {
  return Boolean(text && ARABIC_SCRIPT.test(text));
}

/** Return the hint only when it is English (no Arabic script). Otherwise return undefined. */
export function englishHint(text: string | null | undefined): string | undefined {
  const value = String(text ?? '').trim();
  if (!value || ARABIC_SCRIPT.test(value)) return undefined;
  return value;
}
