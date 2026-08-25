import type { Currency } from '../types';

export const CURRENCY_COOKIE = 'currency';
export const CART_SESSION_COOKIE = 'cartSessionId';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAgeDays = 30): void {
  if (typeof document === 'undefined') return;
  const maxAge = maxAgeDays * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function getCurrency(): Currency {
  const value = readCookie(CURRENCY_COOKIE);
  if (value === 'EUR' || value === 'GBP' || value === 'USD') return value;
  return 'USD';
}

export function setCurrency(currency: Currency): void {
  writeCookie(CURRENCY_COOKIE, currency);
}

export function getCartSessionId(): string {
  let id = readCookie(CART_SESSION_COOKIE);
  if (!id) {
    id = `cart-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    writeCookie(CART_SESSION_COOKIE, id);
  }
  return id;
}

export function ensureCartSessionCookie(): string {
  return getCartSessionId();
}

const RATES: Record<Currency, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
};

const SYMBOLS: Record<Currency, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export function formatPrice(amountUsd: number, currency: Currency = getCurrency()): string {
  const converted = amountUsd * RATES[currency];
  return `${SYMBOLS[currency]}${converted.toFixed(2)}`;
}
