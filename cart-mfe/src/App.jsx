import React, { useState } from 'react';
import { useSelector, useDispatch, useStore, Provider } from 'react-redux';
import { store as localStore } from './store/store';
import { updateQuantity, removeFromCart, clearCart } from './store/cartSlice';
import './App.css';

function CartContent() {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart || { items: [], totalItems: 0, totalPrice: 0 });
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);

  const subtotal = cart.totalPrice || 0;
  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
  const finalTotal = parseFloat((subtotal + tax + shipping).toFixed(2));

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
        <div className="empty-cart-container">
          <div className="empty-icon">🛒</div>
          <h3>Your Cart is Empty</h3>
          <p>Explore our catalog to find premium audio, wearables, and tech gear.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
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
                <div className="cart-item-unit-price">${item.price.toFixed(2)} each</div>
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
                  ${(item.price * item.quantity).toFixed(2)}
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
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Est. Tax (8%)</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            {shipping === 0 ? (
              <span className="shipping-free">FREE</span>
            ) : (
              <span>${shipping.toFixed(2)}</span>
            )}
          </div>

          <div className="summary-row total">
            <span>Order Total</span>
            <span>${finalTotal.toFixed(2)}</span>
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
              Thank you for your purchase. Total charged: <strong>${finalTotal.toFixed(2)}</strong>
            </p>
            <button className="btn-checkout" onClick={closeCheckoutSuccess}>
              Done
            </button>
          </div>
        </div>
      )}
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
