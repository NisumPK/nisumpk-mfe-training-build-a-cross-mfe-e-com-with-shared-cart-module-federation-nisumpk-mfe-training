import { describe, it, expect, beforeEach } from 'vitest';
import {
  saveCartToLocalStorage,
  loadCartFromLocalStorage,
  clearCartLocalStorage,
  saveRecentProduct,
  loadRecentProduct,
  clearRecentProduct,
  CART_STORAGE_KEY,
  getProductIdFromQuery,
  getCouponFromQuery,
  getCouponDiscount,
  getCurrency,
  setCurrency,
  dispatchCartItemAdded,
  CART_ITEM_ADDED,
  createStore,
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  PRODUCTS,
} from '../index';

describe('localStorage cart persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and loads cart data', () => {
    const cart = {
      items: [{ id: 1, name: 'Wireless Headphones', price: 99, quantity: 2, image: '' }],
      totalItems: 2,
      totalPrice: 198,
    };
    saveCartToLocalStorage(cart);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeTruthy();
    expect(loadCartFromLocalStorage()).toEqual(cart);
  });

  it('handles empty cart', () => {
    expect(loadCartFromLocalStorage()).toBeNull();
    clearCartLocalStorage();
    expect(loadCartFromLocalStorage()).toBeNull();
  });

  it('removes cart data', () => {
    saveCartToLocalStorage({ items: [], totalItems: 0, totalPrice: 0 });
    clearCartLocalStorage();
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
  });
});

describe('sessionStorage recent product', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('stores and reads recently viewed product', () => {
    saveRecentProduct(PRODUCTS[0]);
    expect(loadRecentProduct()?.id).toBe(PRODUCTS[0].id);
  });

  it('clears recent product', () => {
    saveRecentProduct(PRODUCTS[0]);
    clearRecentProduct();
    expect(loadRecentProduct()).toBeNull();
  });
});

describe('query parameters', () => {
  it('parses productId', () => {
    expect(getProductIdFromQuery('?productId=10')).toBe(10);
    expect(getProductIdFromQuery('?foo=1')).toBeNull();
  });

  it('parses coupon and discount', () => {
    expect(getCouponFromQuery('?coupon=SAVE10')).toBe('SAVE10');
    expect(getCouponDiscount('SAVE10')).toBe(0.1);
    expect(getCouponDiscount('SAVE20')).toBe(0.2);
    expect(getCouponDiscount(null)).toBe(0);
  });
});

describe('cookies', () => {
  it('sets and reads currency cookie', () => {
    setCurrency('EUR');
    expect(getCurrency()).toBe('EUR');
    setCurrency('USD');
    expect(getCurrency()).toBe('USD');
  });
});

describe('custom events', () => {
  it('dispatches cart:item-added', () => {
    let received: unknown = null;
    const handler = (e: Event) => {
      received = (e as CustomEvent).detail;
    };
    window.addEventListener(CART_ITEM_ADDED, handler);
    dispatchCartItemAdded(PRODUCTS[1]);
    expect(received).toMatchObject({ id: PRODUCTS[1].id, name: PRODUCTS[1].name });
    window.removeEventListener(CART_ITEM_ADDED, handler);
  });
});

describe('shared Redux cart slice', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds items and calculates totals', () => {
    const store = createStore();
    store.dispatch(addToCart(PRODUCTS[0]));
    store.dispatch(addToCart(PRODUCTS[0]));
    store.dispatch(addToCart(PRODUCTS[1]));
    const state = store.getState().cart;
    expect(state.items).toHaveLength(2);
    expect(state.totalItems).toBe(3);
    expect(state.totalPrice).toBe(PRODUCTS[0].price * 2 + PRODUCTS[1].price);
  });

  it('increases and decreases quantity', () => {
    const store = createStore();
    store.dispatch(addToCart(PRODUCTS[0]));
    store.dispatch(increaseQuantity(PRODUCTS[0].id));
    expect(store.getState().cart.items[0].quantity).toBe(2);
    store.dispatch(decreaseQuantity(PRODUCTS[0].id));
    expect(store.getState().cart.items[0].quantity).toBe(1);
  });

  it('removes items and clears cart', () => {
    const store = createStore();
    store.dispatch(addToCart(PRODUCTS[0]));
    store.dispatch(removeFromCart(PRODUCTS[0].id));
    expect(store.getState().cart.items).toHaveLength(0);
    store.dispatch(addToCart(PRODUCTS[1]));
    store.dispatch(clearCart());
    expect(store.getState().cart.totalItems).toBe(0);
    expect(store.getState().cart.totalPrice).toBe(0);
  });
});
