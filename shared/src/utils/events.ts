import type { Product } from '../types';

/** Custom event names for loose-coupled MFE communication. */
export const CART_ITEM_ADDED = 'cart:item-added';
export const CART_CLEARED = 'cart:cleared';
export const CURRENCY_CHANGED = 'currency:changed';

export type CartItemAddedDetail = Product;

export function dispatchCartItemAdded(product: Product): void {
  window.dispatchEvent(
    new CustomEvent(CART_ITEM_ADDED, {
      detail: product,
    }),
  );
}

export function dispatchCartCleared(): void {
  window.dispatchEvent(new CustomEvent(CART_CLEARED));
}

export function dispatchCurrencyChanged(currency: string): void {
  window.dispatchEvent(
    new CustomEvent(CURRENCY_CHANGED, {
      detail: { currency },
    }),
  );
}
