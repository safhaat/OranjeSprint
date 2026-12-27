// Provider API keys (user-owned). Kept apart from normal app settings.
// On the web a key used by browser JavaScript cannot be made fully secret from the device owner,
// so the default is session-only storage; "Remember on this device" is an explicit opt-in.
export type Provider = 'gemini' | 'groq';

const KEY_NAMES: Record<Provider, string> = {
  gemini: 'oranje.key.gemini.v1',
  groq: 'oranje.key.groq.v1',
};
const REMEMBER_FLAG = 'oranje.keys.remember.v1';

function safeLocal(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function safeSession(): Storage | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
  } catch {
    return null;
  }
}

/** True when the user opted in to keeping keys on this device after the app closes. */
export function isRememberEnabled(): boolean {
  try {
    return safeLocal()?.getItem(REMEMBER_FLAG) === '1';
  } catch {
    return false;
  }
}

/** Read a stored key. Session storage is checked first, then the remembered copy. */
export function getKey(provider: Provider): string {
  try {
    const name = KEY_NAMES[provider];
    const value = safeSession()?.getItem(name) ?? (isRememberEnabled() ? safeLocal()?.getItem(name) : null) ?? '';
    return value.trim();
  } catch {
    return '';
  }
}

export function getGeminiKey(): string {
  return getKey('gemini');
}

export function getGroqKey(): string {
  return getKey('groq');
}

/** Remove every stored copy of one provider key. */
export function removeKey(provider: Provider): void {
  try {
    const name = KEY_NAMES[provider];
    safeLocal()?.removeItem(name);
    safeSession()?.removeItem(name);
  } catch {
    /* ignore */
  }
}

/** Remove both provider keys from all storages and turn off "remember". */
export function forgetAllKeys(): void {
  removeKey('gemini');
  removeKey('groq');
  try {
    safeLocal()?.removeItem(REMEMBER_FLAG);
    safeSession()?.removeItem(REMEMBER_FLAG);
  } catch {
    /* ignore */
  }
}

/**
 * Save a key. With `remember` false (default) the key lives only until the tab/app closes.
 * Returns an error message when the input looks malformed, or null on success.
 */
export function saveKey(provider: Provider, rawValue: string, remember = isRememberEnabled()): string | null {
  const value = rawValue.trim();
  const problem = validateKeyFormat(provider, value);
  if (problem) return problem;
  removeKey(provider);
  if (!value) return null;
  try {
    const target = remember ? safeLocal() : safeSession();
    target?.setItem(KEY_NAMES[provider], value);
    if (remember) safeLocal()?.setItem(REMEMBER_FLAG, '1');
  } catch {
    return 'Could not save the key: browser storage is blocked.';
  }
  return null;
}

/** Move stored keys between session-only and remembered storage. */
export function setRememberKeys(remember: boolean): void {
  const gemini = getKey('gemini');
  const groq = getKey('groq');
  try {
    if (remember) safeLocal()?.setItem(REMEMBER_FLAG, '1');
    else safeLocal()?.removeItem(REMEMBER_FLAG);
  } catch {
    /* ignore */
  }
  if (gemini) saveKey('gemini', gemini, remember);
  if (groq) saveKey('groq', groq, remember);
}

/** Local format check before calling the provider. Empty is allowed (clears the key). */
export function validateKeyFormat(provider: Provider, rawValue: string): string | null {
  const value = rawValue.trim();
  if (!value) return null;
  if (/\s/.test(value)) return 'The key must not contain spaces.';
  if (value.length < 16) return 'This key looks too short. Paste the full key from the provider.';
  if (value.length > 400) return 'This key looks too long. Paste only the key.';
  if (/^(your_|YOUR_|xxx|\.\.\.)/.test(value)) return 'Replace the placeholder with your real key.';
  if (provider === 'groq' && !value.startsWith('gsk_')) return 'Groq keys start with "gsk_".';
  if (provider === 'gemini' && !/^(AIza|AQ\.)/.test(value)) return 'Gemini keys from Google AI Studio start with "AIza" or "AQ.".';
  return null;
}

export interface KeyStatus {
  provider: Provider;
  configured: boolean;
  remembered: boolean;
  /** Last four characters, for recognition only. Never the full key. */
  tail: string;
}

export function keyStatus(provider: Provider): KeyStatus {
  const key = getKey(provider);
  return {
    provider,
    configured: key.length > 0,
    remembered: key.length > 0 && isRememberEnabled(),
    tail: key.length >= 4 ? key.slice(-4) : '',
  };
}
