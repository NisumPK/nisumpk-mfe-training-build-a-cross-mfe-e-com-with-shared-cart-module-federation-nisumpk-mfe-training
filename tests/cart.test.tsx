import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import {
  cartReducer,
  addToCart,
  INITIAL_PRODUCTS,
  CART_ITEM_REMOVED_EVENT,
  CART_CLEARED_EVENT
} from '@mfe/shared';
import Cart from '../cart-mfe/src/components/Cart';

describe('Cart MFE Unit & Integration Tests', () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({
      reducer: { cart: cartReducer }
    });
    window.sessionStorage.clear();
    window.localStorage.clear();
    // mock window.confirm to return true for clear cart
    vi.spyOn(window, 'confirm').mockImplementation(() => true);
  });

  it('renders empty cart view when no items are present', () => {
    render(
      <Provider store={store}>
        <Cart />
      </Provider>
    );

    expect(screen.getByText(/Your Cart is Empty/i)).toBeInTheDocument();
  });

  it('renders cart items and calculates total price accurately', () => {
    const item1 = INITIAL_PRODUCTS[0]; // $199.99
    const item2 = INITIAL_PRODUCTS[1]; // $49.99

    store.dispatch(addToCart(item1));
    store.dispatch(addToCart(item1)); // qty = 2 -> 399.98
    store.dispatch(addToCart(item2)); // qty = 1 -> 49.99

    render(
      <Provider store={store}>
        <Cart />
      </Provider>
    );

    expect(screen.getByTestId(`cart-item-${item1.id}`)).toBeInTheDocument();
    expect(screen.getByTestId(`cart-item-${item2.id}`)).toBeInTheDocument();
    expect(screen.getByTestId(`qty-val-${item1.id}`)).toHaveTextContent('2');
    expect(screen.getByTestId(`qty-val-${item2.id}`)).toHaveTextContent('1');

    // Total items = 3
    expect(screen.getByTestId('summary-total-items')).toHaveTextContent('3 items');

    // Subtotal: 399.98 + 49.99 = 449.97
    expect(screen.getByTestId('summary-subtotal')).toHaveTextContent('$449.97');
  });

  it('increases and decreases quantity when buttons are clicked', () => {
    const item = INITIAL_PRODUCTS[0];
    store.dispatch(addToCart(item));

    render(
      <Provider store={store}>
        <Cart />
      </Provider>
    );

    const increaseBtn = screen.getByTestId(`qty-increase-${item.id}`);
    fireEvent.click(increaseBtn);

    expect(screen.getByTestId(`qty-val-${item.id}`)).toHaveTextContent('2');
    expect(store.getState().cart.items[0].quantity).toBe(2);

    const decreaseBtn = screen.getByTestId(`qty-decrease-${item.id}`);
    fireEvent.click(decreaseBtn);

    expect(screen.getByTestId(`qty-val-${item.id}`)).toHaveTextContent('1');
    expect(store.getState().cart.items[0].quantity).toBe(1);
  });

  it('removes item from cart and dispatches cart:item-removed CustomEvent', () => {
    const eventSpy = vi.fn();
    window.addEventListener(CART_ITEM_REMOVED_EVENT, eventSpy);

    const item = INITIAL_PRODUCTS[0];
    store.dispatch(addToCart(item));

    render(
      <Provider store={store}>
        <Cart />
      </Provider>
    );

    const removeBtn = screen.getByTestId(`remove-item-${item.id}`);
    fireEvent.click(removeBtn);

    expect(store.getState().cart.items.length).toBe(0);
    expect(eventSpy).toHaveBeenCalledTimes(1);

    window.removeEventListener(CART_ITEM_REMOVED_EVENT, eventSpy);
  });

  it('clears entire cart and dispatches cart:cleared CustomEvent', () => {
    const eventSpy = vi.fn();
    window.addEventListener(CART_CLEARED_EVENT, eventSpy);

    store.dispatch(addToCart(INITIAL_PRODUCTS[0]));
    store.dispatch(addToCart(INITIAL_PRODUCTS[1]));

    render(
      <Provider store={store}>
        <Cart />
      </Provider>
    );

    const clearBtn = screen.getByTestId('clear-cart-btn');
    fireEvent.click(clearBtn);

    expect(store.getState().cart.items.length).toBe(0);
    expect(store.getState().cart.totalItems).toBe(0);
    expect(store.getState().cart.totalPrice).toBe(0);
    expect(eventSpy).toHaveBeenCalledTimes(1);

    window.removeEventListener(CART_CLEARED_EVENT, eventSpy);
  });

  it('applies coupon code discount correctly (e.g. SAVE10 -> 10% off)', () => {
    const item = INITIAL_PRODUCTS[0]; // $199.99
    store.dispatch(addToCart(item));

    render(
      <Provider store={store}>
        <Cart />
      </Provider>
    );

    const couponInput = screen.getByTestId('coupon-input');
    const applyBtn = screen.getByTestId('apply-coupon-btn');

    fireEvent.change(couponInput, { target: { value: 'SAVE10' } });
    fireEvent.click(applyBtn);

    const state = store.getState().cart;
    expect(state.discountCode).toBe('SAVE10');
    expect(state.discountPercent).toBe(10);
    // 10% of 199.99 = 20.00
    expect(state.discountAmount).toBe(20.00);
    expect(screen.getByTestId('summary-discount-amount')).toHaveTextContent('-$20.00');
  });
});
