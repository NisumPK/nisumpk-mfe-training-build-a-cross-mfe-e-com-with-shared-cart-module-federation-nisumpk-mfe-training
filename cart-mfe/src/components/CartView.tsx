import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart,
  CART_ITEM_ADDED,
  CURRENCY_CHANGED,
  formatPrice,
  getCurrency,
  getCouponFromQuery,
  getCouponDiscount,
  getCartSessionId,
  saveCheckoutStep,
  loadCheckoutStep,
  loadCartFromLocalStorage,
  setCart,
  type Currency,
  type Product,
} from '@mfe-ecommerce/shared';

export function CartView() {
  const dispatch = useDispatch();
  const cart = useSelector(selectCart);
  const [currency, setCurrencyState] = useState<Currency>(() => getCurrency());
  const sessionId = getCartSessionId();
  const [coupon, setCoupon] = useState<string | null>(() => getCouponFromQuery());
  const [checkoutStep, setCheckoutStep] = useState(() => loadCheckoutStep() ?? 'review');
  const [eventLog, setEventLog] = useState<string[]>([]);

  useEffect(() => {
    const onCurrency = (e: Event) => {
      const detail = (e as CustomEvent<{ currency: Currency }>).detail;
      if (detail?.currency) setCurrencyState(detail.currency);
      else setCurrencyState(getCurrency());
    };
    window.addEventListener(CURRENCY_CHANGED, onCurrency);
    return () => window.removeEventListener(CURRENCY_CHANGED, onCurrency);
  }, []);

  // Listen for Custom Events from Catalog MFE (demo of loose coupling).
  // Cart state itself is updated via Shared Redux from Catalog's dispatch(addToCart).
  // The event listener proves cross-MFE window communication without tight imports.
  useEffect(() => {
    const handleItemAdded = (event: Event) => {
      const custom = event as CustomEvent<Product>;
      const product = custom.detail;
      if (!product?.id) return;

      setEventLog((prev) => [
        `CustomEvent "${CART_ITEM_ADDED}": ${product.name} @ $${product.price}`,
        ...prev.slice(0, 4),
      ]);
    };

    window.addEventListener(CART_ITEM_ADDED, handleItemAdded);
    return () => window.removeEventListener(CART_ITEM_ADDED, handleItemAdded);
  }, []);

  // Sync coupon from URL query params
  useEffect(() => {
    const syncCoupon = () => setCoupon(getCouponFromQuery());
    window.addEventListener('popstate', syncCoupon);
    return () => window.removeEventListener('popstate', syncCoupon);
  }, []);

  // Cross-tab sync via storage event (bonus-friendly)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'mfe-ecommerce-cart') return;
      const loaded = loadCartFromLocalStorage();
      if (loaded) dispatch(setCart(loaded));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [dispatch]);

  const discountRate = getCouponDiscount(coupon);
  const discountAmount = cart.totalPrice * discountRate;
  const finalTotal = cart.totalPrice - discountAmount;

  const empty = cart.items.length === 0;

  const stepButtons = useMemo(
    () =>
      (['review', 'shipping', 'payment'] as const).map((step) => (
        <button
          key={step}
          type="button"
          className={`btn ${checkoutStep === step ? 'btn--primary' : 'btn--ghost'}`}
          onClick={() => {
            saveCheckoutStep(step);
            setCheckoutStep(step);
          }}
        >
          {step}
        </button>
      )),
    [checkoutStep],
  );

  return (
    <div className="cart" data-testid="cart-view">
      <header className="cart__header">
        <div>
          <h1>Shopping Cart</h1>
          <p className="cart__meta">
            Session cookie: <code>{sessionId}</code> · Currency cookie: <code>{currency}</code>
          </p>
        </div>
        {!empty && (
          <button
            type="button"
            className="btn btn--danger"
            data-testid="clear-cart"
            onClick={() => dispatch(clearCart())}
          >
            Clear Cart
          </button>
        )}
      </header>

      <section className="cart__session" data-testid="checkout-step">
        <strong>Checkout step</strong> (sessionStorage): {checkoutStep}
        <div className="cart__steps">{stepButtons}</div>
      </section>

      {coupon && (
        <aside className="cart__coupon" data-testid="coupon-banner">
          Coupon from query param <code>?coupon={coupon}</code> — {discountRate * 100}% off
        </aside>
      )}

      {eventLog.length > 0 && (
        <aside className="cart__events" data-testid="event-log">
          <strong>Custom Events received:</strong>
          <ul>
            {eventLog.map((entry, i) => (
              <li key={`${entry}-${i}`}>{entry}</li>
            ))}
          </ul>
        </aside>
      )}

      {empty ? (
        <div className="cart__empty" data-testid="empty-cart">
          <p>Your cart is empty.</p>
          <p className="cart__hint">Add products from the Catalog MFE to get started.</p>
        </div>
      ) : (
        <ul className="cart__list">
          {cart.items.map((item) => (
            <li key={item.id} className="cart__item" data-testid={`cart-item-${item.id}`}>
              <img src={item.image} alt={item.name} />
              <div className="cart__item-info">
                <h2>{item.name}</h2>
                <p>{formatPrice(item.price, currency)} each</p>
              </div>
              <div className="cart__qty">
                <button
                  type="button"
                  className="btn btn--ghost"
                  data-testid={`decrease-${item.id}`}
                  aria-label={`Decrease ${item.name}`}
                  onClick={() => dispatch(decreaseQuantity(item.id))}
                >
                  −
                </button>
                <span data-testid={`qty-${item.id}`}>{item.quantity}</span>
                <button
                  type="button"
                  className="btn btn--ghost"
                  data-testid={`increase-${item.id}`}
                  aria-label={`Increase ${item.name}`}
                  onClick={() => dispatch(increaseQuantity(item.id))}
                >
                  +
                </button>
              </div>
              <div className="cart__line-total">
                {formatPrice(item.price * item.quantity, currency)}
              </div>
              <button
                type="button"
                className="btn btn--ghost"
                data-testid={`remove-${item.id}`}
                onClick={() => dispatch(removeFromCart(item.id))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="cart__totals" data-testid="cart-totals">
        <div>
          <span>Total Items</span>
          <strong data-testid="total-items">{cart.totalItems}</strong>
        </div>
        <div>
          <span>Subtotal</span>
          <strong data-testid="subtotal">{formatPrice(cart.totalPrice, currency)}</strong>
        </div>
        {discountRate > 0 && (
          <div>
            <span>Discount</span>
            <strong data-testid="discount">−{formatPrice(discountAmount, currency)}</strong>
          </div>
        )}
        <div className="cart__grand">
          <span>Total</span>
          <strong data-testid="total-price">{formatPrice(finalTotal, currency)}</strong>
        </div>
        <p className="cart__hint">
          Cart persisted in <code>localStorage</code> key <code>mfe-ecommerce-cart</code>
        </p>
      </footer>
    </div>
  );
}

export default CartView;
