import type { Product } from "./types";

export const CART_ITEM_ADDED_EVENT = "cart:item-added";

export const dispatchCartItemAdded = (product: Product) => {
  window.dispatchEvent(
    new CustomEvent<Product>(CART_ITEM_ADDED_EVENT, {
      detail: product
    })
  );
};

export const listenForCartItemAdded = (handler: (product: Product) => void) => {
  const listener = (event: Event) => {
    handler((event as CustomEvent<Product>).detail);
  };

  window.addEventListener(CART_ITEM_ADDED_EVENT, listener);
  return () => window.removeEventListener(CART_ITEM_ADDED_EVENT, listener);
};
