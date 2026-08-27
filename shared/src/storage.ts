import { CartItem, Product } from './types';

export const CART_STORAGE_KEY = 'cart';
export const RECENT_PRODUCT_KEY = 'recentProduct';
export const CHECKOUT_STEP_KEY = 'checkoutStep';

/**
 * 1️⃣ localStorage Utilities
 * Used for persistent cart data across page reloads and browser sessions.
 */
export const loadCartFromStorage = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('[localStorage] Failed to load cart:', error);
    return [];
  }
};

export const saveCartToStorage = (items: CartItem[]): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('[localStorage] Failed to save cart:', error);
  }
};

export const clearCartFromStorage = (): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CART_STORAGE_KEY);
  } catch (error) {
    console.error('[localStorage] Failed to clear cart:', error);
  }
};

/**
 * Bonus 3: Cross-Tab Synchronization
 * Listens to the window `storage` event fired when another tab modifies localStorage.
 */
export const subscribeToStorageChanges = (
  onCartChange: (items: CartItem[]) => void
): (() => void) => {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY) {
      try {
        const updatedItems = event.newValue ? JSON.parse(event.newValue) : [];
        onCartChange(updatedItems);
      } catch (e) {
        console.error('[storage event] Parse error:', e);
      }
    }
  };

  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
};

/**
 * 2️⃣ sessionStorage Utilities
 * Used for temporary session data (e.g. recently viewed product, current checkout step)
 * cleared automatically when tab is closed.
 */
export const saveRecentProduct = (product: Product): void => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(RECENT_PRODUCT_KEY, JSON.stringify(product));
  } catch (error) {
    console.error('[sessionStorage] Failed to save recent product:', error);
  }
};

export const getRecentProduct = (): Product | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(RECENT_PRODUCT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('[sessionStorage] Failed to get recent product:', error);
    return null;
  }
};

export const saveCheckoutStep = (step: string): void => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(CHECKOUT_STEP_KEY, step);
  } catch (error) {
    console.error('[sessionStorage] Failed to save checkout step:', error);
  }
};

export const getCheckoutStep = (): string => {
  if (typeof window === 'undefined') return 'cart';
  return window.sessionStorage.getItem(CHECKOUT_STEP_KEY) || 'cart';
};
