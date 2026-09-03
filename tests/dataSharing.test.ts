import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  saveCartToStorage,
  loadCartFromStorage,
  clearCartFromStorage,
  saveRecentProduct,
  getRecentProduct,
  saveCheckoutStep,
  getCheckoutStep,
  setCookie,
  getCookie,
  deleteCookie,
  formatPrice,
  dispatchCartItemAdded,
  subscribeToCartItemAdded,
  dispatchCartItemRemoved,
  subscribeToCartItemRemoved,
  dispatchCartCleared,
  subscribeToCartCleared,
  subscribeToStorageChanges,
  CART_STORAGE_KEY,
  INITIAL_PRODUCTS,
  CartItem
} from '@mfe/shared';

describe('Data-Sharing Toolbox Comprehensive Tests', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    // Clear cookies
    document.cookie.split(';').forEach((c) => {
      document.cookie = c
        .replace(/^ +/, '')
        .replace(/=.*/, '=;expires=' + new Date().toUTCString() + ';path=/');
    });
  });

  // 1️⃣ localStorage Tests
  describe('1️⃣ localStorage Mechanism', () => {
    it('saves and reloads cart data faithfully', () => {
      const mockItems: CartItem[] = [
        {
          id: 1,
          name: 'Item 1',
          price: 99.99,
          description: 'Desc',
          image: 'img.jpg',
          quantity: 2
        }
      ];

      saveCartToStorage(mockItems);
      const loaded = loadCartFromStorage();
      expect(loaded).toHaveLength(1);
      expect(loaded[0].id).toBe(1);
      expect(loaded[0].quantity).toBe(2);
    });

    it('handles an empty cart or invalid JSON gracefully', () => {
      clearCartFromStorage();
      expect(loadCartFromStorage()).toEqual([]);

      window.localStorage.setItem(CART_STORAGE_KEY, 'invalid-json{{{');
      expect(loadCartFromStorage()).toEqual([]);
    });

    it('synchronizes across tabs via storage event (Bonus 3)', () => {
      const callback = vi.fn();
      const unsubscribe = subscribeToStorageChanges(callback);

      const newItems: CartItem[] = [
        {
          id: 2,
          name: 'Tab Synced Item',
          price: 49.99,
          description: 'Desc',
          image: 'img.jpg',
          quantity: 1
        }
      ];

      // Simulate a storage event from another tab
      const storageEvent = new StorageEvent('storage', {
        key: CART_STORAGE_KEY,
        newValue: JSON.stringify(newItems)
      });
      window.dispatchEvent(storageEvent);

      expect(callback).toHaveBeenCalledWith(newItems);
      unsubscribe();
    });
  });

  // 2️⃣ sessionStorage Tests
  describe('2️⃣ sessionStorage Mechanism', () => {
    it('saves and retrieves recently viewed product', () => {
      const product = INITIAL_PRODUCTS[0];
      saveRecentProduct(product);

      const recent = getRecentProduct();
      expect(recent).not.toBeNull();
      expect(recent?.id).toBe(product.id);
      expect(recent?.name).toBe(product.name);
    });

    it('tracks checkout steps in sessionStorage', () => {
      expect(getCheckoutStep()).toBe('cart');
      saveCheckoutStep('shipping');
      expect(getCheckoutStep()).toBe('shipping');
    });
  });

  // 3️⃣ Cookies Tests
  describe('3️⃣ Cookies Mechanism', () => {
    it('sets and retrieves currency and session preferences', () => {
      setCookie('currency', 'EUR', 7);
      expect(getCookie('currency')).toBe('EUR');

      setCookie('cartSessionId', 'sess_test123', 1);
      expect(getCookie('cartSessionId')).toBe('sess_test123');

      deleteCookie('currency');
      expect(getCookie('currency')).toBeNull();
    });

    it('formats prices correctly according to active currency', () => {
      const amountUSD = 100;
      expect(formatPrice(amountUSD, 'USD')).toBe('$100.00');
      expect(formatPrice(amountUSD, 'EUR')).toBe('€92.00');
      expect(formatPrice(amountUSD, 'GBP')).toBe('£79.00');
      expect(formatPrice(amountUSD, 'JPY')).toBe('¥15,050');
    });
  });

  // 4️⃣ Query Parameters Tests
  describe('4️⃣ Query Parameters Mechanism', () => {
    it('parses URL query parameters accurately for deep linking', () => {
      const testUrl = 'http://localhost:5000/catalog?productId=10&category=Audio';
      const parsedParams = new URL(testUrl).searchParams;

      expect(parsedParams.get('productId')).toBe('10');
      expect(parsedParams.get('category')).toBe('Audio');
      expect(parsedParams.get('nonexistent')).toBeNull();
    });

    it('parses coupon query parameters accurately', () => {
      const testUrl = 'http://localhost:5000/cart?coupon=SAVE10';
      const parsedParams = new URL(testUrl).searchParams;

      expect(parsedParams.get('coupon')).toBe('SAVE10');
    });
  });

  // 5️⃣ Custom Events Tests
  describe('5️⃣ Custom Events Mechanism', () => {
    it('dispatches and intercepts cart:item-added event', () => {
      const callback = vi.fn();
      const unsubscribe = subscribeToCartItemAdded(callback);

      const product = INITIAL_PRODUCTS[0];
      dispatchCartItemAdded(product, 'Catalog-MFE');

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          product,
          source: 'Catalog-MFE',
          quantity: 1
        })
      );

      unsubscribe();
    });

    it('dispatches and intercepts cart:item-removed event', () => {
      const callback = vi.fn();
      const unsubscribe = subscribeToCartItemRemoved(callback);

      dispatchCartItemRemoved(42, 'Cart-MFE');

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 42,
          source: 'Cart-MFE'
        })
      );

      unsubscribe();
    });

    it('dispatches and intercepts cart:cleared event', () => {
      const callback = vi.fn();
      const unsubscribe = subscribeToCartCleared(callback);

      dispatchCartCleared('Cart-MFE');

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          source: 'Cart-MFE'
        })
      );

      unsubscribe();
    });
  });
});
