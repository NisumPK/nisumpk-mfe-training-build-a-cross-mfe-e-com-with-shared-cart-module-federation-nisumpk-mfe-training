import type { CartState, Currency, Product } from "./types";

export const CART_STORAGE_KEY = "mfe-ecommerce:cart";
export const RECENT_PRODUCT_KEY = "mfe-ecommerce:recentProduct";
export const CHECKOUT_STEP_KEY = "mfe-ecommerce:checkoutStep";
export const CURRENCY_COOKIE = "currency";
export const CART_SESSION_COOKIE = "cartSessionId";

export const emptyCart: CartState = {
  items: [],
  totalItems: 0,
  totalPrice: 0
};

const isBrowser = () => typeof window !== "undefined";

export const calculateCart = (items: CartState["items"]): CartState => ({
  items,
  totalItems: items.reduce((total, item) => total + item.quantity, 0),
  totalPrice: items.reduce((total, item) => total + item.price * item.quantity, 0)
});

export const loadCart = (): CartState => {
  if (!isBrowser()) return emptyCart;

  try {
    const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!savedCart) return emptyCart;
    const parsed = JSON.parse(savedCart) as CartState;
    if (!Array.isArray(parsed.items)) return emptyCart;
    return calculateCart(parsed.items);
  } catch {
    return emptyCart;
  }
};

export const saveCart = (cart: CartState) => {
  if (!isBrowser()) return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
};

export const removeCart = () => {
  if (!isBrowser()) return;
  window.localStorage.removeItem(CART_STORAGE_KEY);
};

export const saveRecentProduct = (product: Product) => {
  if (!isBrowser()) return;
  window.sessionStorage.setItem(RECENT_PRODUCT_KEY, JSON.stringify(product));
};

export const loadRecentProduct = (): Product | null => {
  if (!isBrowser()) return null;

  try {
    const savedProduct = window.sessionStorage.getItem(RECENT_PRODUCT_KEY);
    return savedProduct ? (JSON.parse(savedProduct) as Product) : null;
  } catch {
    return null;
  }
};

export const saveCheckoutStep = (step: string) => {
  if (!isBrowser()) return;
  window.sessionStorage.setItem(CHECKOUT_STEP_KEY, step);
};

export const loadCheckoutStep = () => {
  if (!isBrowser()) return "cart";
  return window.sessionStorage.getItem(CHECKOUT_STEP_KEY) ?? "cart";
};

export const setCookie = (name: string, value: string, days = 30) => {
  if (!isBrowser()) return;
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
};

export const getCookie = (name: string) => {
  if (!isBrowser()) return "";
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${encodeURIComponent(name)}=`));

  return cookie ? decodeURIComponent(cookie.split("=")[1] ?? "") : "";
};

export const ensureCartSessionCookie = () => {
  const existingSession = getCookie(CART_SESSION_COOKIE);
  if (existingSession) return existingSession;

  const sessionId = crypto.randomUUID();
  setCookie(CART_SESSION_COOKIE, sessionId, 7);
  return sessionId;
};

export const ensureCurrencyCookie = (fallback: Currency = "USD") => {
  const currency = getCookie(CURRENCY_COOKIE) as Currency;
  if (currency) return currency;
  setCookie(CURRENCY_COOKIE, fallback);
  return fallback;
};
