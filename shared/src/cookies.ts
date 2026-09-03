import { Currency } from './types';

export const CURRENCY_COOKIE_NAME = 'currency';
export const SESSION_COOKIE_NAME = 'cartSessionId';

/**
 * 3️⃣ Cookie Utilities
 * Used for lightweight shared preferences & session IDs across MFEs and SSR/server.
 */
export const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  const nameEQ = `${encodeURIComponent(name)}=`;
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) {
      return decodeURIComponent(c.substring(nameEQ.length, c.length));
    }
  }
  return null;
};

export const setCookie = (name: string, value: string, days: number = 7): void => {
  if (typeof document === 'undefined') return;
  let expires = '';
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    expires = `; expires=${date.toUTCString()}`;
  }
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}${expires}; path=/; SameSite=Lax`;
};

export const deleteCookie = (name: string): void => {
  if (typeof document === 'undefined') return;
  document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
};

export const getStoredCurrency = (): Currency => {
  const val = getCookie(CURRENCY_COOKIE_NAME);
  if (val === 'EUR' || val === 'GBP' || val === 'JPY') {
    return val;
  }
  return 'USD';
};

export const setStoredCurrency = (currency: Currency): void => {
  setCookie(CURRENCY_COOKIE_NAME, currency, 30);
  // Dispatch custom event so listeners know currency changed
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('currency:changed', { detail: { currency } }));
  }
};

export const getCartSessionId = (): string => {
  let sessionId = getCookie(SESSION_COOKIE_NAME);
  if (!sessionId) {
    sessionId = `sess_${Math.random().toString(36).substring(2, 10)}_${Date.now().toString(36)}`;
    setCookie(SESSION_COOKIE_NAME, sessionId, 1);
  }
  return sessionId;
};
