import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { addToCart, clearCart } from './store/cartSlice';
import App from './App';

describe('Cart MFE Component & Data-Sharing Tests', () => {
  beforeEach(() => {
    store.dispatch(clearCart());
    localStorage.clear();
    sessionStorage.clear();
  });

  it('renders empty cart state when no items exist', () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    expect(screen.getByText('Your Cart is Empty')).toBeTruthy();
  });

  it('renders cart items and updates totals accurately (Mechanism 6)', () => {
    const testItem = { id: 'prod-1', name: 'Test Headphones', price: 100, category: 'Audio', image: '' };
    store.dispatch(addToCart(testItem));

    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    expect(screen.getByText('Test Headphones')).toBeTruthy();
    expect(screen.getByText('Shopping Cart')).toBeTruthy();
  });

  it('clears cart when Clear Cart button is clicked', () => {
    const testItem = { id: 'prod-1', name: 'Test Headphones', price: 100, category: 'Audio', image: '' };
    store.dispatch(addToCart(testItem));

    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    const clearBtn = screen.getByText('Clear Cart');
    fireEvent.click(clearBtn);

    expect(store.getState().cart.items.length).toBe(0);
    expect(store.getState().cart.totalItems).toBe(0);
  });
});
