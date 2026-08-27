import { configureStore } from '@reduxjs/toolkit';
import cartReducer, { syncFromStorage } from './cartSlice';
import { loadCartFromStorage, saveCartToStorage } from './storage';

export const createSharedStore = (preloadedItems = loadCartFromStorage()) => {
  const store = configureStore({
    reducer: {
      cart: cartReducer
    }
  });

  // Rehydrate from localStorage if items exist
  if (preloadedItems && preloadedItems.length > 0) {
    store.dispatch(syncFromStorage(preloadedItems));
  }

  // Subscribe to store updates to persist cart state into localStorage automatically
  let prevItems = store.getState().cart.items;
  store.subscribe(() => {
    const currentItems = store.getState().cart.items;
    if (currentItems !== prevItems) {
      prevItems = currentItems;
      saveCartToStorage(currentItems);
    }
  });

  return store;
};

// Singleton store instance used across the shared module
export const sharedStore = createSharedStore();

export type RootState = ReturnType<typeof sharedStore.getState>;
export type AppDispatch = typeof sharedStore.dispatch;
