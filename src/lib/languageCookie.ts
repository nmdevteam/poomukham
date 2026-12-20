import type { Language } from '../types/medicamp';

export const LANGUAGE_COOKIE_NAME = 'poomukham_lang';
const LEGACY_STORAGE_KEY = 'medicamp_lang';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

function parseLanguageValue(raw: string | null | undefined): Language | null {
  if (!raw) return null;
  const normalized = raw.trim();
  return normalized === 'ml' || normalized === 'en' ? normalized : null;
}

function readCookieValue(): Language | null {
  if (typeof document === 'undefined') return null;

  const entries = document.cookie ? document.cookie.split(';') : [];
  for (const entry of entries) {
    const [rawName, ...rest] = entry.trim().split('=');
    if (rawName === LANGUAGE_COOKIE_NAME) {
      try {
        const value = decodeURIComponent(rest.join('='));
        const parsed = parseLanguageValue(value);
        if (parsed) return parsed;
      } catch {
        const parsed = parseLanguageValue(rest.join('='));
        if (parsed) return parsed;
      }
    }
  }
  return null;
}

function writeCookieWithAttributes(language: Language, extraAttrs: string): boolean {
  const expires = new Date(Date.now() + ONE_YEAR_SECONDS * 1000).toUTCString();
  document.cookie = `${LANGUAGE_COOKIE_NAME}=${encodeURIComponent(language)}; path=/; max-age=${ONE_YEAR_SECONDS}; expires=${expires}; ${extraAttrs}`;
  return readCookieValue() === language;
}

export function getSavedLanguageCookie(): Language | null {
  const cookieLang = readCookieValue();
  if (cookieLang) return cookieLang;

  // Fallback for preview iframes or browsers that block third-party cookies
  try {
    const stored = parseLanguageValue(window.localStorage.getItem(LANGUAGE_COOKIE_NAME));
    if (stored) {
      setLanguageCookie(stored);
      return stored;
    }
  } catch {
    // Ignore storage errors
  }

  return null;
}

export function setLanguageCookie(language: Language): void {
  if (typeof document === 'undefined') return;

  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';

  // Prefer standard first-party cookie; on HTTPS cross-site iframes, fall back to
  // SameSite=None; Secure (with Partitioned/CHIPS when supported) so the browser saves it.
  let saved = writeCookieWithAttributes(language, 'SameSite=Lax');
  if (!saved && isHttps) {
    saved = writeCookieWithAttributes(language, 'SameSite=None; Secure; Partitioned');
  }
  if (!saved && isHttps) {
    writeCookieWithAttributes(language, 'SameSite=None; Secure');
  }

  try {
    window.localStorage.setItem(LANGUAGE_COOKIE_NAME, language);
    window.localStorage.setItem(LEGACY_STORAGE_KEY, language);
  } catch {
    // Ignore storage errors
  }
}
