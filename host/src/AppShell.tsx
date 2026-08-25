import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  selectTotalItems,
  getCurrency,
  setCurrency,
  dispatchCurrencyChanged,
  ensureCartSessionCookie,
  getCartSessionId,
  type Currency,
} from '@mfe-ecommerce/shared';
import { DataSharingPanel } from './DataSharingPanel';
import { ErrorBoundary } from './ErrorBoundary';

const CatalogApp = lazy(() => import('catalog/CatalogApp'));
const CartApp = lazy(() => import('cart/CartApp'));

function LoadingFallback({ label }: { label: string }) {
  return (
    <div className="loading" role="status">
      Loading {label} MFE…
      <p className="loading__hint">
        Make sure the remote is running (build + preview on its port).
      </p>
    </div>
  );
}

export function AppShell() {
  const totalItems = useSelector(selectTotalItems);
  const navigate = useNavigate();
  const location = useLocation();
  const [currency, setCurrencyState] = useState<Currency>(() => getCurrency());
  const [sessionId] = useState(() => {
    ensureCartSessionCookie();
    return getCartSessionId();
  });

  useEffect(() => {
    const onCurrency = (e: Event) => {
      const detail = (e as CustomEvent<{ currency: Currency }>).detail;
      if (detail?.currency) setCurrencyState(detail.currency);
    };
    window.addEventListener('currency:changed', onCurrency);
    return () => window.removeEventListener('currency:changed', onCurrency);
  }, []);

  const handleCurrencyChange = (value: Currency) => {
    setCurrency(value);
    setCurrencyState(value);
    dispatchCurrencyChanged(value);
  };

  return (
    <div className="shell">
      <header className="shell__header">
        <div className="shell__brand">
          <span className="shell__logo">MFE</span>
          <div>
            <strong>E-Commerce Shell</strong>
            <p>Host · Module Federation</p>
          </div>
        </div>

        <nav className="shell__nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Home
          </NavLink>
          <NavLink to="/catalog" className={({ isActive }) => (isActive ? 'active' : '')}>
            Catalog
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => (isActive ? 'active' : '')}>
            Cart
            <span className="badge" data-testid="cart-badge">
              {totalItems}
            </span>
          </NavLink>
          <NavLink to="/toolbox" className={({ isActive }) => (isActive ? 'active' : '')}>
            Data Toolbox
          </NavLink>
        </nav>

        <div className="shell__prefs">
          <label>
            Currency{' '}
            <select
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value as Currency)}
              data-testid="currency-select"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </label>
          <span className="shell__session" title="cartSessionId cookie">
            {sessionId.slice(0, 18)}…
          </span>
        </div>
      </header>

      <main className="shell__main">
        <Routes>
          <Route
            path="/"
            element={
              <section className="home">
                <h1>Cross-MFE E-Commerce</h1>
                <p>
                  Independently built Catalog and Cart micro frontends, composed by this Host via
                  Webpack/Vite Module Federation, sharing cart state through Redux and browser APIs.
                </p>
                <div className="home__actions">
                  <button type="button" className="btn btn--primary" onClick={() => navigate('/catalog')}>
                    Browse Catalog
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => navigate('/cart?coupon=SAVE10')}
                  >
                    Open Cart with coupon
                  </button>
                </div>
                <ul className="home__list">
                  <li>localStorage — persistent cart</li>
                  <li>sessionStorage — recently viewed / checkout step</li>
                  <li>Cookies — currency & cart session id</li>
                  <li>Query params — productId & coupon</li>
                  <li>Custom Events — cart:item-added</li>
                  <li>Shared Redux — single cart store across MFEs</li>
                </ul>
              </section>
            }
          />
          <Route
            path="/catalog"
            element={
              <ErrorBoundary name="Catalog">
                <Suspense fallback={<LoadingFallback label="Catalog" />}>
                  <CatalogApp key={location.search} />
                </Suspense>
              </ErrorBoundary>
            }
          />
          <Route
            path="/cart"
            element={
              <ErrorBoundary name="Cart">
                <Suspense fallback={<LoadingFallback label="Cart" />}>
                  <CartApp key={location.search} />
                </Suspense>
              </ErrorBoundary>
            }
          />
          <Route path="/toolbox" element={<DataSharingPanel />} />
        </Routes>
      </main>

      <footer className="shell__footer">
        Assignment 2 · Module Federation · Data-Sharing Toolbox
      </footer>
    </div>
  );
}
