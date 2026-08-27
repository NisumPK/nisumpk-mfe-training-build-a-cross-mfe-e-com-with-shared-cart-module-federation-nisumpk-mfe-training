import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import {
  cartReducer,
  CART_ITEM_ADDED_EVENT,
  INITIAL_PRODUCTS,
  getRecentProduct
} from '@mfe/shared';
import Catalog from '../catalog-mfe/src/components/Catalog';

describe('Catalog MFE Unit & Integration Tests', () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({
      reducer: { cart: cartReducer },
    });
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  it('renders all products correctly (minimum 8 products requirement)', () => {
    render(
      <Provider store={store}>
        <Catalog />
      </Provider>
    );

    // Verify minimum 8 products requirement from README
    expect(INITIAL_PRODUCTS.length).toBeGreaterThanOrEqual(8);

    // Verify catalog title and product cards are rendered
    expect(screen.getByText(/Curated Tech Essentials/i)).toBeInTheDocument();
    const productCards = screen.getAllByTestId(/^product-card-/);
    expect(productCards.length).toBe(INITIAL_PRODUCTS.length);
  });

  it('filters products by category correctly', () => {
    render(
      <Provider store={store}>
        <Catalog />
      </Provider>
    );

    // Click 'Audio' category filter
    const audioFilterBtn = screen.getByTestId('category-filter-Audio');
    fireEvent.click(audioFilterBtn);

    const productCards = screen.getAllByTestId(/^product-card-/);
    const audioProducts = INITIAL_PRODUCTS.filter((p) => p.category === 'Audio');
    expect(productCards.length).toBe(audioProducts.length);
  });

  it('searches products by query string', () => {
    render(
      <Provider store={store}>
        <Catalog />
      </Provider>
    );

    const searchInput = screen.getByTestId('catalog-search-input');
    fireEvent.change(searchInput, { target: { value: 'Headphones' } });

    expect(screen.getByText(/AcousticPro Wireless Noise-Cancelling Headphones/i)).toBeInTheDocument();
    expect(screen.queryByText(/ErgoLift Aluminum Laptop Stand/i)).not.toBeInTheDocument();
  });

  it('dispatches Redux addToCart action when Add to Cart button is clicked', () => {
    render(
      <Provider store={store}>
        <Catalog />
      </Provider>
    );

    const firstProduct = INITIAL_PRODUCTS[0];
    const addBtn = screen.getByTestId(`add-to-cart-btn-${firstProduct.id}`);

    // Click add to cart
    fireEvent.click(addBtn);

    const state = store.getState().cart;
    expect(state.totalItems).toBe(1);
    expect(state.items[0].id).toBe(firstProduct.id);
    expect(state.items[0].quantity).toBe(1);
    expect(state.totalPrice).toBe(firstProduct.price);
  });

  it('dispatches CustomEvent "cart:item-added" with product detail payload', () => {
    const eventSpy = vi.fn();
    window.addEventListener(CART_ITEM_ADDED_EVENT, eventSpy);

    render(
      <Provider store={store}>
        <Catalog />
      </Provider>
    );

    const firstProduct = INITIAL_PRODUCTS[0];
    const addBtn = screen.getByTestId(`add-to-cart-btn-${firstProduct.id}`);
    fireEvent.click(addBtn);

    expect(eventSpy).toHaveBeenCalledTimes(1);
    const dispatchedCustomEvent = eventSpy.mock.calls[0][0] as CustomEvent;
    expect(dispatchedCustomEvent.detail.product.id).toBe(firstProduct.id);
    expect(dispatchedCustomEvent.detail.source).toBe('Catalog-MFE');

    window.removeEventListener(CART_ITEM_ADDED_EVENT, eventSpy);
  });

  it('records viewed product in sessionStorage when product is selected', () => {
    render(
      <Provider store={store}>
        <Catalog />
      </Provider>
    );

    const firstProduct = INITIAL_PRODUCTS[0];
    const card = screen.getByTestId(`product-card-${firstProduct.id}`);
    fireEvent.click(card);

    // Verify modal is open
    expect(screen.getByTestId('product-details-modal')).toBeInTheDocument();

    // Verify 2️⃣ sessionStorage was populated
    const recent = getRecentProduct();
    expect(recent).not.toBeNull();
    expect(recent?.id).toBe(firstProduct.id);
  });
});
