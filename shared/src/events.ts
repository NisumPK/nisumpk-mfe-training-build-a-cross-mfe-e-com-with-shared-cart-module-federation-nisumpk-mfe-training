import { CartItem, Product, CustomCartEventDetail, Currency } from './types';

export const CART_ITEM_ADDED_EVENT = 'cart:item-added';
export const CART_ITEM_REMOVED_EVENT = 'cart:item-removed';
export const CART_CLEARED_EVENT = 'cart:cleared';
export const CURRENCY_CHANGED_EVENT = 'currency:changed';

/**
 * 5️⃣ Custom Events Utilities
 * Browser-native decoupled publish-subscribe pattern across MFEs.
 */

export const dispatchCartItemAdded = (
  product: Product | CartItem,
  source: CustomCartEventDetail['source'] = 'Catalog-MFE'
): void => {
  if (typeof window === 'undefined') return;
  const detail: CustomCartEventDetail = {
    product,
    quantity: 1,
    timestamp: Date.now(),
    source
  };
  window.dispatchEvent(new CustomEvent(CART_ITEM_ADDED_EVENT, { detail }));
};

export const dispatchCartItemRemoved = (
  id: number,
  source: CustomCartEventDetail['source'] = 'Cart-MFE'
): void => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(CART_ITEM_REMOVED_EVENT, {
      detail: { id, timestamp: Date.now(), source }
    })
  );
};

export const dispatchCartCleared = (
  source: CustomCartEventDetail['source'] = 'Cart-MFE'
): void => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(CART_CLEARED_EVENT, {
      detail: { timestamp: Date.now(), source }
    })
  );
};

export const subscribeToCartItemAdded = (
  callback: (detail: CustomCartEventDetail) => void
): (() => void) => {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const customEvt = event as CustomEvent<CustomCartEventDetail>;
    callback(customEvt.detail);
  };
  window.addEventListener(CART_ITEM_ADDED_EVENT, handler);
  return () => window.removeEventListener(CART_ITEM_ADDED_EVENT, handler);
};

export const subscribeToCartItemRemoved = (
  callback: (detail: { id: number; timestamp: number; source: string }) => void
): (() => void) => {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const customEvt = event as CustomEvent<{ id: number; timestamp: number; source: string }>;
    callback(customEvt.detail);
  };
  window.addEventListener(CART_ITEM_REMOVED_EVENT, handler);
  return () => window.removeEventListener(CART_ITEM_REMOVED_EVENT, handler);
};

export const subscribeToCartCleared = (
  callback: (detail: { timestamp: number; source: string }) => void
): (() => void) => {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const customEvt = event as CustomEvent<{ timestamp: number; source: string }>;
    callback(customEvt.detail);
  };
  window.addEventListener(CART_CLEARED_EVENT, handler);
  return () => window.removeEventListener(CART_CLEARED_EVENT, handler);
};

export const subscribeToCurrencyChanged = (
  callback: (currency: Currency) => void
): (() => void) => {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const customEvt = event as CustomEvent<{ currency: Currency }>;
    callback(customEvt.detail.currency);
  };
  window.addEventListener(CURRENCY_CHANGED_EVENT, handler);
  return () => window.removeEventListener(CURRENCY_CHANGED_EVENT, handler);
};
