import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import {
  createStore,
  addToCart,
  PRODUCTS,
  clearCartLocalStorage,
} from '@mfe-ecommerce/shared';
import { CartView } from '../components/CartView';

function renderCart(preloaded = false) {
  const store = createStore();
  if (preloaded) {
    store.dispatch(addToCart(PRODUCTS[0]));
    store.dispatch(addToCart(PRODUCTS[1]));
  }
  const utils = render(
    <Provider store={store}>
      <CartView />
    </Provider>,
  );
  return { store, ...utils };
}

describe('Cart MFE', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearCartLocalStorage();
  });

  it('shows empty cart message', () => {
    renderCart(false);
    expect(screen.getByTestId('empty-cart')).toBeInTheDocument();
  });

  it('renders cart items', () => {
    renderCart(true);
    expect(screen.getByTestId('cart-item-1')).toBeInTheDocument();
    expect(screen.getByTestId('cart-item-2')).toBeInTheDocument();
    expect(screen.getByTestId('total-items')).toHaveTextContent('2');
  });

  it('increases quantity', async () => {
    const user = userEvent.setup();
    renderCart(true);
    await user.click(screen.getByTestId('increase-1'));
    expect(screen.getByTestId('qty-1')).toHaveTextContent('2');
    expect(screen.getByTestId('total-items')).toHaveTextContent('3');
  });

  it('decreases quantity', async () => {
    const user = userEvent.setup();
    const { store } = renderCart(true);
    await act(async () => {
      store.dispatch(addToCart(PRODUCTS[0]));
    });
    await user.click(screen.getByTestId('decrease-1'));
    expect(screen.getByTestId('qty-1')).toHaveTextContent('1');
  });

  it('removes items', async () => {
    const user = userEvent.setup();
    renderCart(true);
    await user.click(screen.getByTestId('remove-1'));
    expect(screen.queryByTestId('cart-item-1')).not.toBeInTheDocument();
  });

  it('calculates total price correctly', () => {
    renderCart(true);
    const expected = PRODUCTS[0].price + PRODUCTS[1].price;
    expect(screen.getByTestId('total-price')).toHaveTextContent(`$${expected.toFixed(2)}`);
  });

  it('clears the cart', async () => {
    const user = userEvent.setup();
    renderCart(true);
    await user.click(screen.getByTestId('clear-cart'));
    expect(screen.getByTestId('empty-cart')).toBeInTheDocument();
    expect(screen.getByTestId('total-items')).toHaveTextContent('0');
  });

  it('handles custom event logging', async () => {
    renderCart(false);
    await act(async () => {
      window.dispatchEvent(
        new CustomEvent('cart:item-added', {
          detail: PRODUCTS[0],
        }),
      );
    });
    await waitFor(() => {
      expect(screen.getByTestId('event-log')).toHaveTextContent('Wireless Headphones');
    });
  });
});
