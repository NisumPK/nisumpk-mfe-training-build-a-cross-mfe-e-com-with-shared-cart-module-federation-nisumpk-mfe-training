import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';

export function createStore() {
  return configureStore({
    reducer: {
      cart: cartReducer,
    },
  });
}

export type AppStore = ReturnType<typeof createStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

declare global {
  interface Window {
    __MFE_SHARED_STORE__?: AppStore;
  }
}

/**
 * Returns the singleton Redux store shared across Host + MFEs.
 * Stored on `window` so separately bundled remotes resolve the same instance
 * even when the shared package is duplicated in each build.
 */
export function getSharedStore(): AppStore {
  if (typeof window !== 'undefined' && window.__MFE_SHARED_STORE__) {
    return window.__MFE_SHARED_STORE__;
  }
  const store = createStore();
  if (typeof window !== 'undefined') {
    window.__MFE_SHARED_STORE__ = store;
  }
  return store;
}

export function setSharedStore(store: AppStore): void {
  if (typeof window !== 'undefined') {
    window.__MFE_SHARED_STORE__ = store;
  }
}
