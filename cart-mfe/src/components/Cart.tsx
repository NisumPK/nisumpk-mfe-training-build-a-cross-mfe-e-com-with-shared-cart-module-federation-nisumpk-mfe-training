import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Tag,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Clock
} from 'lucide-react';
import {
  RootState,
  CartItem,
  Product,
  updateQuantity,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon,
  syncFromStorage,
  getStoredCurrency,
  subscribeToCurrencyChanged,
  formatPrice,
  Currency,
  getQueryParam,
  setQueryParam,
  dispatchCartItemRemoved,
  dispatchCartCleared,
  subscribeToStorageChanges,
  getRecentProduct,
  saveCheckoutStep,
  getCheckoutStep
} from '@mfe/shared';

interface CartProps {
  onNavigateToCatalog?: () => void;
}

export const Cart: React.FC<CartProps> = ({ onNavigateToCatalog }) => {
  const dispatch = useDispatch();
  // 6️⃣ Shared Redux State
  const cart = useSelector((state: RootState) => state.cart);

  const [currency, setCurrency] = useState<Currency>(getStoredCurrency());
  const [couponInput, setCouponInput] = useState<string>('');
  const [recentProduct, setRecentProduct] = useState<Product | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<string>('cart');
  const [checkoutCompleted, setCheckoutCompleted] = useState<boolean>(false);

  // 3️⃣ Cookies: currency updates
  useEffect(() => {
    const unsub = subscribeToCurrencyChanged(setCurrency);
    return () => unsub();
  }, []);

  // 2️⃣ sessionStorage: load recently viewed product & checkout step
  useEffect(() => {
    setRecentProduct(getRecentProduct());
    setCheckoutStep(getCheckoutStep());
  }, []);

  // 4️⃣ Query Parameters: read coupon from URL if provided (e.g. ?coupon=SAVE10)
  useEffect(() => {
    const urlCoupon = getQueryParam('coupon');
    if (urlCoupon) {
      setCouponInput(urlCoupon);
      dispatch(applyCoupon(urlCoupon));
    }
  }, [dispatch]);

  // Bonus 3: Cross-tab synchronization via storage event
  useEffect(() => {
    const unsub = subscribeToStorageChanges((items: CartItem[]) => {
      dispatch(syncFromStorage(items));
    });
    return () => unsub();
  }, [dispatch]);

  // Cart actions
  const handleIncrease = (item: CartItem) => {
    dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }));
  };

  const handleDecrease = (item: CartItem) => {
    if (item.quantity <= 1) {
      handleRemove(item.id);
    } else {
      dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }));
    }
  };

  const handleRemove = (id: number) => {
    // 6️⃣ Shared Redux
    dispatch(removeFromCart(id));
    // 5️⃣ Custom Events
    dispatchCartItemRemoved(id, 'Cart-MFE');
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear your shopping cart?')) {
      // 6️⃣ Shared Redux
      dispatch(clearCart());
      // 5️⃣ Custom Events
      dispatchCartCleared('Cart-MFE');
      // 4️⃣ Query Parameters: clear coupon
      setQueryParam('coupon', null);
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    dispatch(applyCoupon(couponInput));
    // 4️⃣ Query Parameters: update URL so it's shareable/bookmarkable
    setQueryParam('coupon', couponInput.trim().toUpperCase());
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
    setCouponInput('');
    setQueryParam('coupon', null);
  };

  const handleCheckout = () => {
    // 2️⃣ sessionStorage: save checkout step
    const nextStep = checkoutStep === 'cart' ? 'shipping' : 'completed';
    setCheckoutStep(nextStep);
    saveCheckoutStep(nextStep);

    if (nextStep === 'completed') {
      setCheckoutCompleted(true);
      setTimeout(() => {
        dispatch(clearCart());
        dispatchCartCleared('Cart-MFE');
        setCheckoutCompleted(false);
        setCheckoutStep('cart');
        saveCheckoutStep('cart');
      }, 3000);
    }
  };

  if (checkoutCompleted) {
    return (
      <div className="cart-container">
        <div className="empty-cart-view" style={{ borderColor: 'var(--accent-emerald)' }}>
          <CheckCircle2 size={72} color="#10b981" style={{ marginBottom: '1rem' }} />
          <h2 className="empty-cart-title" style={{ color: '#10b981' }}>Order Placed Successfully!</h2>
          <p className="empty-cart-desc">
            Thank you for your order. Your federated cart has been checked out and storage cleared.
          </p>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="cart-container" data-testid="cart-mfe-root">
        <div className="empty-cart-view">
          <ShoppingBag className="empty-cart-icon" />
          <h2 className="empty-cart-title">Your Cart is Empty</h2>
          <p className="empty-cart-desc">
            Explore our curated tech essentials and add items to see Module Federation & shared Redux in action.
          </p>
          {onNavigateToCatalog && (
            <button type="button" className="btn-browse" onClick={onNavigateToCatalog}>
              <span>Explore Products</span>
              <ArrowRight size={16} />
            </button>
          )}

          {/* 2️⃣ sessionStorage display: Recently viewed product */}
          {recentProduct && (
            <div style={{
              marginTop: '2rem',
              padding: '1rem',
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.08)',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-cyan)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                <Clock size={14} />
                <strong>sessionStorage: Recently Viewed Item</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <img
                  src={recentProduct.image}
                  alt={recentProduct.name}
                  style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '4px' }}
                />
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f9fafb' }}>{recentProduct.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{formatPrice(recentProduct.price, currency)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Financial calculations
  const shippingCost = cart.totalPrice > 100 ? 0 : 9.99;
  const estimatedTax = Math.round(cart.finalPrice * 0.08 * 100) / 100;
  const grandTotal = Math.round((cart.finalPrice + shippingCost + estimatedTax) * 100) / 100;

  return (
    <div className="cart-container" data-testid="cart-mfe-root">
      <div className="cart-header">
        <div>
          <h1 className="cart-title">Shopping Cart</h1>
          <p className="cart-subtitle">
            Shared cross-MFE cart state with Redux Toolkit, localStorage persistence, and event synchronization.
          </p>
        </div>

        <button
          type="button"
          className="btn-clear-cart"
          onClick={handleClear}
          aria-label="Clear shopping cart"
          data-testid="clear-cart-btn"
        >
          <RotateCcw size={14} />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="cart-layout">
        {/* Items List */}
        <div className="cart-items-panel" data-testid="cart-items-list">
          {cart.items.map((item) => (
            <div key={item.id} className="cart-item-card" data-testid={`cart-item-${item.id}`}>
              <img
                src={item.image}
                alt={item.name}
                className="cart-item-thumb"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90"><rect width="90" height="90" fill="%231f2937"/><text x="50%" y="50%" fill="%239ca3af" font-size="12" font-family="sans-serif" text-anchor="middle" dominant-baseline="middle">Item</text></svg>`;
                }}
              />

              <div className="cart-item-info">
                <h3 className="cart-item-name">{item.name}</h3>
                <span className="cart-item-unit-price">
                  Unit: {formatPrice(item.price, currency)}
                </span>
              </div>

              {/* Quantity Controls */}
              <div className="cart-qty-control">
                <button
                  type="button"
                  className="btn-qty"
                  onClick={() => handleDecrease(item)}
                  aria-label="Decrease quantity"
                  data-testid={`qty-decrease-${item.id}`}
                >
                  <Minus size={14} />
                </button>
                <span className="qty-val" data-testid={`qty-val-${item.id}`}>
                  {item.quantity}
                </span>
                <button
                  type="button"
                  className="btn-qty"
                  onClick={() => handleIncrease(item)}
                  aria-label="Increase quantity"
                  data-testid={`qty-increase-${item.id}`}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Price & Remove */}
              <div className="cart-item-actions">
                <span className="cart-item-total" data-testid={`item-total-${item.id}`}>
                  {formatPrice(item.price * item.quantity, currency)}
                </span>
                <button
                  type="button"
                  className="btn-remove-item"
                  onClick={() => handleRemove(item.id)}
                  aria-label={`Remove ${item.name}`}
                  data-testid={`remove-item-${item.id}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Checkout Panel */}
        <div className="cart-summary-panel" data-testid="cart-summary-panel">
          <h2 className="summary-title">Order Summary</h2>

          <div className="summary-row">
            <span>Total Items</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }} data-testid="summary-total-items">
              {cart.totalItems} items
            </span>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }} data-testid="summary-subtotal">
              {formatPrice(cart.totalPrice, currency)}
            </span>
          </div>

          {cart.discountPercent > 0 && (
            <div className="summary-row discount">
              <span>Promo Code ({cart.discountCode} - {cart.discountPercent}%)</span>
              <span data-testid="summary-discount-amount">-{formatPrice(cart.discountAmount, currency)}</span>
            </div>
          )}

          <div className="summary-row">
            <span>Shipping</span>
            <span>{shippingCost === 0 ? 'Free' : formatPrice(shippingCost, currency)}</span>
          </div>

          <div className="summary-row">
            <span>Estimated Tax (8%)</span>
            <span>{formatPrice(estimatedTax, currency)}</span>
          </div>

          {/* 4️⃣ Query Parameters: Coupon Box */}
          <div className="coupon-box">
            <div className="coupon-label">
              <Tag size={13} />
              <span>Promo Code (Query Parameter Synced)</span>
            </div>

            {cart.discountCode ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>
                  Active: {cart.discountCode} ({cart.discountPercent}% Off)
                </span>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', fontSize: '0.75rem' }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="coupon-input-group">
                <input
                  type="text"
                  placeholder="SAVE10, VIP20"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="coupon-input"
                  aria-label="Enter coupon code"
                  data-testid="coupon-input"
                />
                <button type="submit" className="btn-apply-coupon" data-testid="apply-coupon-btn">
                  Apply
                </button>
              </form>
            )}

            <div className="coupon-tags">
              <span>Try:</span>
              <span className="coupon-hint" onClick={() => { setCouponInput('SAVE10'); dispatch(applyCoupon('SAVE10')); setQueryParam('coupon', 'SAVE10'); }}>
                SAVE10 (10%)
              </span>
              <span className="coupon-hint" onClick={() => { setCouponInput('VIP20'); dispatch(applyCoupon('VIP20')); setQueryParam('coupon', 'VIP20'); }}>
                VIP20 (20%)
              </span>
            </div>
          </div>

          <div className="summary-divider" />

          <div className="summary-row total">
            <span>Grand Total</span>
            <span className="summary-total-price" data-testid="summary-grand-total">
              {formatPrice(grandTotal, currency)}
            </span>
          </div>

          <button
            type="button"
            className="btn-checkout"
            onClick={handleCheckout}
            data-testid="checkout-btn"
          >
            <span>
              {checkoutStep === 'cart' ? 'Proceed to Shipping' : 'Confirm Order'}
            </span>
            <ArrowRight size={18} />
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            marginTop: '1rem',
            color: 'var(--text-muted)',
            fontSize: '0.75rem'
          }}>
            <ShieldCheck size={14} color="#10b981" />
            <span>Secure 256-Bit Encrypted Checkout</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
