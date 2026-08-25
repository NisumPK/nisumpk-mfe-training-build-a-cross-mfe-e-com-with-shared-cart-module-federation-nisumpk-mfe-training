import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  clearCart,
  CURRENCY_COOKIE,
  decreaseQuantity,
  getCookie,
  hydrateCart,
  increaseQuantity,
  listenForCartItemAdded,
  loadCheckoutStep,
  removeFromCart,
  saveCheckoutStep,
  selectCart,
  useAppDispatch,
  useAppSelector,
  type Product
} from "@mfe/shared";
import "./styles.css";

const formatCurrency = (value: number, coupon: string | null) => {
  const discounted = coupon === "SAVE10" ? value * 0.9 : value;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(discounted);
};

export default function CartApp() {
  const dispatch = useAppDispatch();
  const cart = useAppSelector(selectCart);
  const location = useLocation();
  const coupon = new URLSearchParams(location.search).get("coupon");
  const [lastEventProduct, setLastEventProduct] = useState<Product | null>(null);
  const [checkoutStep, setCheckoutStep] = useState(loadCheckoutStep());
  const currency = getCookie(CURRENCY_COOKIE) || "USD";

  useEffect(() => {
    dispatch(hydrateCart());

    return listenForCartItemAdded((product) => {
      setLastEventProduct(product);
    });
  }, [dispatch]);

  const itemLabel = useMemo(
    () => `${cart.totalItems} ${cart.totalItems === 1 ? "item" : "items"}`,
    [cart.totalItems]
  );

  const handleStepChange = (step: string) => {
    setCheckoutStep(step);
    saveCheckoutStep(step);
  };

  return (
    <section className="cart-mfe">
      <div className="cart-header">
        <div>
          <p className="eyebrow">Cart MFE</p>
          <h1>Shopping Cart</h1>
        </div>
        <div className="cart-facts">
          <span>{itemLabel}</span>
          <span>Currency cookie: {currency}</span>
          {coupon ? <span>Coupon query: {coupon}</span> : null}
        </div>
      </div>

      {lastEventProduct ? (
        <div className="event-banner">CustomEvent received: {lastEventProduct.name}</div>
      ) : null}

      <div className="checkout-steps" aria-label="Checkout step">
        {["cart", "shipping", "payment"].map((step) => (
          <button
            className={checkoutStep === step ? "active" : ""}
            key={step}
            onClick={() => handleStepChange(step)}
          >
            {step}
          </button>
        ))}
      </div>

      {cart.items.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty</h2>
          <p>Add products from the Catalog MFE. The persisted cart entry is removed when empty.</p>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <article className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div className="cart-item-info">
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                  <strong>{formatCurrency(item.price, null)}</strong>
                </div>
                <div className="quantity-controls">
                  <button aria-label={`Decrease ${item.name}`} onClick={() => dispatch(decreaseQuantity(item.id))}>
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button aria-label={`Increase ${item.name}`} onClick={() => dispatch(increaseQuantity(item.id))}>
                    +
                  </button>
                  <button className="remove" onClick={() => dispatch(removeFromCart(item.id))}>
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>

          <aside className="totals-panel">
            <h2>Order Summary</h2>
            <div>
              <span>Total items</span>
              <strong>{cart.totalItems}</strong>
            </div>
            <div>
              <span>Subtotal</span>
              <strong>{formatCurrency(cart.totalPrice, null)}</strong>
            </div>
            {coupon === "SAVE10" ? (
              <div>
                <span>SAVE10</span>
                <strong>-10%</strong>
              </div>
            ) : null}
            <div className="grand-total">
              <span>Total</span>
              <strong>{formatCurrency(cart.totalPrice, coupon)}</strong>
            </div>
            <button onClick={() => dispatch(clearCart())}>Clear cart</button>
          </aside>
        </div>
      )}
    </section>
  );
}
