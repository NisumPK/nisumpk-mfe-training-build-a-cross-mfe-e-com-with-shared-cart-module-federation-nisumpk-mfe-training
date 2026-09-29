import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  selectCart,
  CART_STORAGE_KEY,
  RECENT_PRODUCT_KEY,
  CHECKOUT_STEP_KEY,
  loadCartFromLocalStorage,
  loadRecentProduct,
  loadCheckoutStep,
  getCurrency,
  getCartSessionId,
  CURRENCY_COOKIE,
  CART_SESSION_COOKIE,
  getQueryParam,
} from '@mfe-ecommerce/shared';

/** Live panel demonstrating all six data-sharing mechanisms. */
export function DataSharingPanel() {
  const cart = useSelector(selectCart);
  const [localCart, setLocalCart] = useState(() => loadCartFromLocalStorage());
  const [recent, setRecent] = useState(() => loadRecentProduct());
  const [checkoutStep, setCheckoutStep] = useState(() => loadCheckoutStep());
  const [cookies, setCookies] = useState(document.cookie);

  useEffect(() => {
    const tick = () => {
      setLocalCart(loadCartFromLocalStorage());
      setRecent(loadRecentProduct());
      setCheckoutStep(loadCheckoutStep());
      setCookies(document.cookie);
    };
    const id = window.setInterval(tick, 800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="toolbox">
      <h1>Data-Sharing Toolbox</h1>
      <p>Live values from each mechanism used by the Catalog and Cart MFEs.</p>

      <div className="toolbox__grid">
        <article>
          <h2>1. localStorage</h2>
          <p>
            Key: <code>{CART_STORAGE_KEY}</code>
          </p>
          <pre data-testid="toolbox-localstorage">
            {JSON.stringify(localCart ?? { items: [], note: 'empty' }, null, 2)}
          </pre>
        </article>

        <article>
          <h2>2. sessionStorage</h2>
          <p>
            Keys: <code>{RECENT_PRODUCT_KEY}</code>, <code>{CHECKOUT_STEP_KEY}</code>
          </p>
          <pre data-testid="toolbox-sessionstorage">
            {JSON.stringify(
              {
                recentProduct: recent,
                checkoutStep,
              },
              null,
              2,
            )}
          </pre>
        </article>

        <article>
          <h2>3. Cookies</h2>
          <p>
            <code>{CURRENCY_COOKIE}</code>={getCurrency()} · <code>{CART_SESSION_COOKIE}</code>=
            {getCartSessionId()}
          </p>
          <pre data-testid="toolbox-cookies">{cookies || '(none)'}</pre>
        </article>

        <article>
          <h2>4. Query Parameters</h2>
          <p>Current URL search:</p>
          <pre data-testid="toolbox-query">
            {JSON.stringify(
              {
                search: window.location.search || '(none)',
                productId: getQueryParam('productId'),
                coupon: getQueryParam('coupon'),
              },
              null,
              2,
            )}
          </pre>
          <p>
            Try <code>/catalog?productId=1</code> or <code>/cart?coupon=SAVE10</code>
          </p>
        </article>

        <article>
          <h2>5. Custom Events</h2>
          <p>
            Catalog dispatches <code>cart:item-added</code> on Add to Cart. Cart listens and logs
            the event. Open the Cart page after adding an item to see the event log.
          </p>
        </article>

        <article>
          <h2>6. Shared Redux</h2>
          <p>Single store consumed by Host, Catalog, and Cart via Module Federation singletons.</p>
          <pre data-testid="toolbox-redux">{JSON.stringify(cart, null, 2)}</pre>
        </article>
      </div>
    </section>
  );
}
