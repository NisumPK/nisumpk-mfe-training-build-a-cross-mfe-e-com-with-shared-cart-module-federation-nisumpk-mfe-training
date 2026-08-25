import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from './store/store';
import App from './App';
import { products } from './data/products';

describe('Catalog MFE Component & Data-Sharing Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('renders all 8 products in the catalog grid', () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    expect(products.length).toBeGreaterThanOrEqual(8);
    products.forEach((prod) => {
      const elements = screen.getAllByText(prod.name);
      expect(elements.length).toBeGreaterThan(0);
    });
  });

  it('sets sessionStorage (mfe_recent_product) when product details are inspected (Mechanism 2)', () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    const firstProduct = products[0];
    const detailsBtn = screen.getAllByText('Details')[0];
    fireEvent.click(detailsBtn);

    const stored = sessionStorage.getItem('mfe_recent_product');
    expect(stored).toBeTruthy();
    expect(JSON.parse(stored).id).toBe(firstProduct.id);
  });

  it('dispatches Custom Event (cart:item-added) when Add to Cart is clicked (Mechanism 5)', () => {
    const customEventSpy = vi.fn();
    window.addEventListener('cart:item-added', customEventSpy);

    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    const addBtn = screen.getAllByText('Add to Cart')[0];
    fireEvent.click(addBtn);

    expect(customEventSpy).toHaveBeenCalled();
    const eventDetail = customEventSpy.mock.calls[0][0].detail;
    expect(eventDetail.product).toBeDefined();
  });
});
