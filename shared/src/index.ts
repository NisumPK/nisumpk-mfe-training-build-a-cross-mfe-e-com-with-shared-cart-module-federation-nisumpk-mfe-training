export type { Product, CartItem, CartState, Currency } from './types';
export { PRODUCTS, getProductById } from './data/products';
export {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  setCart,
  selectCart,
  selectCartItems,
  selectTotalItems,
  selectTotalPrice,
} from './store/cartSlice';
export {
  createStore,
  getSharedStore,
  setSharedStore,
  type AppStore,
  type RootState,
  type AppDispatch,
} from './store';
export {
  CART_STORAGE_KEY,
  RECENT_PRODUCT_KEY,
  CHECKOUT_STEP_KEY,
  saveCartToLocalStorage,
  loadCartFromLocalStorage,
  clearCartLocalStorage,
  saveRecentProduct,
  loadRecentProduct,
  clearRecentProduct,
  saveCheckoutStep,
  loadCheckoutStep,
} from './utils/storage';
export {
  CURRENCY_COOKIE,
  CART_SESSION_COOKIE,
  getCurrency,
  setCurrency,
  getCartSessionId,
  ensureCartSessionCookie,
  formatPrice,
} from './utils/cookies';
export {
  CART_ITEM_ADDED,
  CART_CLEARED,
  CURRENCY_CHANGED,
  dispatchCartItemAdded,
  dispatchCartCleared,
  dispatchCurrencyChanged,
  type CartItemAddedDetail,
} from './utils/events';
export {
  getQueryParam,
  getProductIdFromQuery,
  getCouponFromQuery,
  buildCatalogProductUrl,
  buildCartCouponUrl,
  getCouponDiscount,
} from './utils/query';
