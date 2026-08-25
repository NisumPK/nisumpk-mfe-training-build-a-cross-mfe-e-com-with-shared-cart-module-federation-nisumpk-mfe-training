import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch, useStore, Provider } from 'react-redux';
import { store as localStore } from './store/store';
import { updateQuantity, removeFromCart, clearCart } from './store/cartSlice';
import { formatCurrency, getCookie, initCookies } from './utils/cookieUtils';
import InspectorBar from './components/InspectorBar';
import './App.css';

function CartContent() {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart || { items: [], totalItems: 0, totalPrice: 0 });
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [eventToast, setEventToast] = useState('');

  useEffect(() => {
    initCookies();
    setCurrency(getCookie('currency') || 'USD');

    // Check query params for ?coupon=
    const checkQueryParams = () => {
      const searchParams = new URLSearchParams(window.location.search);
      const couponParam = searchParams.get('coupon');
      if (couponParam) {
        if (couponParam.toUpperCase() === 'SAVE10') {
          setAppliedCoupon({ code: 'SAVE10', discountPercent: 10 });
        } else if (couponParam.toUpperCase() === 'DISCOUNT20') {
          setAppliedCoupon({ code: 'DISCOUNT20', discountPercent: 20 });
        } else {
          setAppliedCoupon(null);
        }
      } else {
        setAppliedCoupon(null);
      }
    };

    checkQueryParams();

    // Listen for custom events
    const handleItemAdded = (e) => {
      const productName = e.detail?.product?.name || 'New Item';
      setEventToast(`⚡ Custom Event Caught: Added "${productName}"`);
      setTimeout(() => setEventToast(''), 3500);
    };

    const handleCookieChange = () => {
      setCurrency(getCookie('currency') || 'USD');
    };

    window.addEventListener('cart:item-added', handleItemAdded);
    window.addEventListener('cookie:changed', handleCookieChange);
    window.addEventListener('popstate', checkQueryParams);

    return () => {
      window.removeEventListener('cart:item-added', handleItemAdded);
      window.removeEventListener('cookie:changed', handleCookieChange);
      window.removeEventListener('popstate', checkQueryParams);
    };
  }, []);

  const rawSubtotal = cart.totalPrice || 0;
  const discountRate = appliedCoupon ? appliedCoupon.discountPercent / 100 : 0;
  const discountAmount = parseFloat((rawSubtotal * discountRate).toFixed(2));
  const subtotalAfterDiscount = Math.max(0, rawSubtotal - discountAmount);

  const tax = parseFloat((subtotalAfterDiscount * 0.08).toFixed(2));
  const shipping = subtotalAfterDiscount > 100 || subtotalAfterDiscount === 0 ? 0 : 9.99;
  const finalTotal = parseFloat((subtotalAfterDiscount + tax + shipping).toFixed(2));

  const handleCheckout = () => {
    setShowCheckoutSuccess(true);
  };

  const closeCheckoutSuccess = () => {
    setShowCheckoutSuccess(false);
    dispatch(clearCart());
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="cart-container">
        {eventToast && (
          <div style={{
            position: 'fixed',
            bottom: '4rem',
            right: '2rem',
            background: '#4f46e5',
            color: '#fff',
            padding: '0.75rem 1.25rem',
            borderRadius: '0.5rem',
            fontWeight: 600,
            zIndex: 100
          }}>
            {eventToast}
          </div>
        )}
        <div className="empty-cart-container">
          <div className="empty-icon">🛒</div>
          <h3>Your Cart is Empty</h3>
          <p>Explore our catalog to find premium audio, wearables, and tech gear.</p>
        </div>
        <InspectorBar />
      </div>
    );
  }

  return (
    <div className="cart-container">
      {eventToast && (
        <div style={{
          position: 'fixed',
          bottom: '4rem',
          right: '2rem',
          background: '#4f46e5',
          color: '#fff',
          padding: '0.75rem 1.25rem',
          borderRadius: '0.5rem',
          fontWeight: 600,
          boxShadow: '0 8px 20px rgba(0,0,0,0.4)',
          zIndex: 100
        }}>
          {eventToast}
        </div>
      )}

      <header className="cart-header">
        <h2 className="cart-title">
          Shopping Cart
          <span className="cart-badge">{cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'}</span>
        </h2>
        <button className="btn-clear-cart" onClick={() => dispatch(clearCart())}>
          Clear Cart
        </button>
      </header>

      <div className="cart-layout">
        <div className="cart-items-list">
          {cart.items.map((item) => (
            <div key={item.id} className="cart-item-card">
              <img src={item.image} alt={item.name} className="cart-item-thumb" />
              <div className="cart-item-info">
                <h4 className="cart-item-title">{item.name}</h4>
                {item.category && <span className="cart-item-category">{item.category}</span>}
                <div className="cart-item-unit-price">
                  {formatCurrency(item.price, currency)} each
                </div>
              </div>

              <div className="cart-item-actions">
                <div className="qty-controls">
                  <button
                    className="qty-btn"
                    onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}
                  >
                    -
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                  >
                    +
                  </button>
                </div>

                <div className="cart-item-subtotal">
                  {formatCurrency(item.price * item.quantity, currency)}
                </div>

                <button
                  className="btn-remove"
                  title="Remove item"
                  onClick={() => dispatch(removeFromCart(item.id))}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="summary-card">
          <h3 className="summary-title">Order Summary</h3>
          <div className="summary-row">
            <span>Total Items</span>
            <span>{cart.totalItems}</span>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatCurrency(rawSubtotal, currency)}</span>
          </div>

          {/* Mechanism 4: Applied Coupon Query Parameter */}
          {appliedCoupon && (
            <div className="summary-row" style={{ color: '#34d399', fontWeight: 600 }}>
              <span>🏷️ Coupon ({appliedCoupon.code})</span>
              <span>-{formatCurrency(discountAmount, currency)} ({appliedCoupon.discountPercent}%)</span>
            </div>
          )}

          <div className="summary-row">
            <span>Est. Tax (8%)</span>
            <span>{formatCurrency(tax, currency)}</span>
          </div>

          <div className="summary-row">
            <span>Shipping</span>
            {shipping === 0 ? (
              <span className="shipping-free">FREE</span>
            ) : (
              <span>{formatCurrency(shipping, currency)}</span>
            )}
          </div>

          <div className="summary-row total">
            <span>Order Total</span>
            <span>{formatCurrency(finalTotal, currency)}</span>
          </div>

          <button className="btn-checkout" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </div>
      </div>

      {showCheckoutSuccess && (
        <div className="checkout-modal">
          <div className="checkout-box">
            <div className="check-icon">✓</div>
            <h3>Order Placed Successfully!</h3>
            <p style={{ color: 'var(--text-muted)', margin: '0.75rem 0 1.5rem 0' }}>
              Thank you for your purchase. Total charged: <strong>{formatCurrency(finalTotal, currency)}</strong>
            </p>
            <button className="btn-checkout" onClick={closeCheckoutSuccess}>
              Done
            </button>
          </div>
        </div>
      )}

      {/* Mechanism 7: MFE Data-Sharing Toolbox Inspector */}
      <InspectorBar />
    </div>
  );
}

export default function App() {
  let hasStore = true;
  try {
    useStore();
  } catch (e) {
    hasStore = false;
  }

  if (!hasStore) {
    return (
      <Provider store={localStore}>
        <CartContent />
      </Provider>
    );
  }

  return <CartContent />;
}
