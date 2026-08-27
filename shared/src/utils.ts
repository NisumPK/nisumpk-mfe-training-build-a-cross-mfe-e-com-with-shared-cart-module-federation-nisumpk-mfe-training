import { Currency, CurrencyConfig } from './types';

export const CURRENCY_CONFIGS: Record<Currency, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', rateFromUSD: 1.0 },
  EUR: { code: 'EUR', symbol: '€', rateFromUSD: 0.92 },
  GBP: { code: 'GBP', symbol: '£', rateFromUSD: 0.79 },
  JPY: { code: 'JPY', symbol: '¥', rateFromUSD: 150.5 }
};

export const formatPrice = (amountInUSD: number, currency: Currency = 'USD'): string => {
  const config = CURRENCY_CONFIGS[currency] || CURRENCY_CONFIGS.USD;
  const converted = amountInUSD * config.rateFromUSD;

  if (currency === 'JPY') {
    return `${config.symbol}${Math.round(converted).toLocaleString()}`;
  }

  return `${config.symbol}${converted.toFixed(2)}`;
};

/**
 * 4️⃣ Query Parameters Utilities
 * Parses and builds URL query strings for deep linking and shareable URLs.
 */
export const getQueryParam = (key: string): string | null => {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
};

export const setQueryParam = (key: string, value: string | null): void => {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (value === null || value === '') {
    url.searchParams.delete(key);
  } else {
    url.searchParams.set(key, value);
  }
  window.history.pushState({}, '', url.toString());
};
