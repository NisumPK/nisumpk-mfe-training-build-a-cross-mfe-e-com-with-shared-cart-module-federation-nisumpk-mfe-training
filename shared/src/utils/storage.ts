import type { CartState, Product } from '../types';

export const CART_STORAGE_KEY = 'mfe-ecommerce-cart';
export const RECENT_PRODUCT_KEY = 'recentProduct';
export const CHECKOUT_STEP_KEY = 'checkoutStep';

/** Persist cart to localStorage so it survives page refresh. */
export function saveCartToLocalStorage(cart: CartState): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // QuotaExceeded or private mode — fail silently
  }
}

/** Read cart from localStorage. Returns null for empty/missing/invalid data. */
export function loadCartFromLocalStorage(): CartState | null {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CartState;
    if (!parsed.items || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Remove cart data from localStorage. */
export function clearCartLocalStorage(): void {
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Store recently viewed product in sessionStorage (cleared when tab closes). */
export function saveRecentProduct(product: Product): void {
  try {
    sessionStorage.setItem(RECENT_PRODUCT_KEY, JSON.stringify(product));
  } catch {
    // ignore
  }
}

export function loadRecentProduct(): Product | null {
  try {
    const raw = sessionStorage.getItem(RECENT_PRODUCT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Product;
  } catch {
    return null;
  }
}

export function clearRecentProduct(): void {
  try {
    sessionStorage.removeItem(RECENT_PRODUCT_KEY);
  } catch {
    // ignore
  }
}

export function saveCheckoutStep(step: string): void {
  try {
    sessionStorage.setItem(CHECKOUT_STEP_KEY, step);
  } catch {
    // ignore
  }
}

export function loadCheckoutStep(): string | null {
  try {
    return sessionStorage.getItem(CHECKOUT_STEP_KEY);
  } catch {
    return null;
  }
}
