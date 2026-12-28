// Small text helpers.
const ARABIC_SCRIPT = /[\u0600-\u06FF]/;

/** True when the text contains Arabic script. */
export function hasArabic(text: string | null | undefined): boolean {
  return Boolean(text && ARABIC_SCRIPT.test(text));
}

/** Trimmed hint text, whatever the script. Arabic hints are first-class here. */
export function hintText(text: string | null | undefined): string | undefined {
  const value = String(text ?? '').trim();
  return value || undefined;
}

/** @deprecated Use hintText: Arabic hints are no longer filtered out. */
export const englishHint = hintText;

/** Writing direction for a mixed-script UI. Arabic strings render right-to-left. */
export function dirFor(text: string | null | undefined): 'rtl' | 'ltr' {
  return hasArabic(text) ? 'rtl' : 'ltr';
}
