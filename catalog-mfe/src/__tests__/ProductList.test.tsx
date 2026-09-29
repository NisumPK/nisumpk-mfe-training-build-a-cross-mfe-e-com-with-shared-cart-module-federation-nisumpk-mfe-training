import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createStore, PRODUCTS, CART_ITEM_ADDED, clearCartLocalStorage } from '@mfe-ecommerce/shared';
import { ProductList } from '../components/ProductList';

function renderCatalog() {
  const store = createStore();
  const utils = render(
    <Provider store={store}>
      <ProductList />
    </Provider>,
  );
  return { store, ...utils };
}

describe('Catalog MFE', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearCartLocalStorage();
  });

  it('renders products correctly', () => {
    renderCatalog();
    expect(screen.getByTestId('product-grid')).toBeInTheDocument();
    expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();
    expect(screen.getAllByText(/Add to Cart/i).length).toBeGreaterThanOrEqual(8);
  });

  it('dispatches Redux addToCart action', async () => {
    const user = userEvent.setup();
    const { store } = renderCatalog();
    await user.click(screen.getByTestId('add-to-cart-1'));
    const state = store.getState().cart;
    expect(state.items).toHaveLength(1);
    expect(state.items[0].id).toBe(PRODUCTS[0].id);
    expect(state.totalItems).toBe(1);
  });

  it('dispatches custom cart:item-added event', async () => {
    const user = userEvent.setup();
    const handler = vi.fn();
    window.addEventListener(CART_ITEM_ADDED, handler);
    renderCatalog();
    await user.click(screen.getByTestId('add-to-cart-1'));
    expect(handler).toHaveBeenCalled();
    const event = handler.mock.calls[0][0] as CustomEvent;
    expect(event.detail.name).toBe('Wireless Headphones');
    window.removeEventListener(CART_ITEM_ADDED, handler);
  });

  it('stores recent product in sessionStorage on add', async () => {
    const user = userEvent.setup();
    renderCatalog();
    await user.click(screen.getByTestId('add-to-cart-2'));
    const raw = sessionStorage.getItem('recentProduct');
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!).name).toBe('Laptop Stand');
  });
});
