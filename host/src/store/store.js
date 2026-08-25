import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';

const loadCartFromLocalStorage = () => {
  try {
    const serializedState = localStorage.getItem('mfe_cart_data');
    if (!serializedState) return undefined;
    return JSON.parse(serializedState);
  } catch (e) {
    console.error('Could not load cart from localStorage', e);
    return undefined;
  }
};

const preloadedCart = loadCartFromLocalStorage();

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
  preloadedState: preloadedCart ? { cart: preloadedCart } : undefined,
});

store.subscribe(() => {
  try {
    const state = store.getState();
    localStorage.setItem('mfe_cart_data', JSON.stringify(state.cart));
  } catch (e) {
    console.error('Could not save cart to localStorage', e);
  }
});
