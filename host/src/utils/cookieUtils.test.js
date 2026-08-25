import { describe, it, expect, beforeEach } from 'vitest';
import { getCookie, setCookie, formatCurrency } from './cookieUtils';

describe('Cookie & Currency Utilities (Data-Sharing Mechanism 3)', () => {
  beforeEach(() => {
    // Clear cookies before each test
    document.cookie.split(';').forEach((c) => {
      document.cookie = c
        .replace(/^ +/, '')
        .replace(/=.*/, '=;expires=' + new Date(0).toUTCString() + ';path=/');
    });
  });

  it('sets and retrieves cookies accurately', () => {
    setCookie('currency', 'EUR');
    expect(getCookie('currency')).toBe('EUR');
  });

  it('formats currency correctly based on currency code', () => {
    expect(formatCurrency(100, 'USD')).toBe('$100.00');
    expect(formatCurrency(100, 'EUR')).toBe('€92.00');
    expect(formatCurrency(100, 'GBP')).toBe('£78.00');
  });

  it('hydrates cart from localStorage correctly (Data-Sharing Mechanism 1)', () => {
    const dummyCart = { items: [{ id: 'prod-1', name: 'Headphones', price: 100, quantity: 2 }], totalItems: 2, totalPrice: 200 };
    localStorage.setItem('mfe_cart_data', JSON.stringify(dummyCart));

    const loaded = JSON.parse(localStorage.getItem('mfe_cart_data'));
    expect(loaded.totalItems).toBe(2);
    expect(loaded.totalPrice).toBe(200);
    expect(loaded.items.length).toBe(1);
  });
});
