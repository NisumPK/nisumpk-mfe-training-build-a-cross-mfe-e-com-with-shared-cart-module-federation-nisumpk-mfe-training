import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ErrorBoundary from './components/ErrorBoundary';
import InspectorBar from './components/InspectorBar';
import { getCookie, setCookie, initCookies } from './utils/cookieUtils';
import './App.css';

// Lazy load remote micro-frontends
const CatalogApp = React.lazy(() => import('catalog_mfe/CatalogApp'));
const CartApp = React.lazy(() => import('cart_mfe/CartApp'));

function LoadingFallback({ name }) {
  return (
    <div className="mfe-loading-fallback">
      <div className="spinner"></div>
      <p>Loading {name || 'Micro-Frontend'}...</p>
    </div>
  );
}

export default function App() {
  const totalItems = useSelector((state) => state.cart?.totalItems || 0);
  const [isPulsing, setIsPulsing] = useState(false);
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    initCookies();
    setCurrency(getCookie('currency') || 'USD');

    const handleCookieChange = () => {
      setCurrency(getCookie('currency') || 'USD');
    };

    window.addEventListener('cookie:changed', handleCookieChange);
    return () => window.removeEventListener('cookie:changed', handleCookieChange);
  }, []);

  // Trigger badge pulse animation when totalItems changes
  useEffect(() => {
    if (totalItems > 0) {
      setIsPulsing(true);
      const timer = setTimeout(() => setIsPulsing(false), 400);
      return () => clearTimeout(timer);
    }
  }, [totalItems]);

  const handleCurrencyChange = (e) => {
    const newCurrency = e.target.value;
    setCookie('currency', newCurrency);
    setCurrency(newCurrency);
  };

  return (
    <BrowserRouter>
      <div className="host-shell">
        <header className="host-header">
          <NavLink to="/" className="brand-title">
            ⚡ MFE E-Commerce Hub
          </NavLink>

          <nav className="host-nav">
            <NavLink
              to="/"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              end
            >
              📦 Catalog
            </NavLink>

            <NavLink
              to="/cart"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              🛒 Cart
              {totalItems > 0 && (
                <span className={`header-badge ${isPulsing ? 'badge-pulse' : ''}`}>
                  {totalItems}
                </span>
              )}
            </NavLink>

            <select
              className="currency-select"
              value={currency}
              onChange={handleCurrencyChange}
              title="Select Currency"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </nav>
        </header>

        <main className="host-content">
          <Routes>
            <Route
              path="/"
              element={
                <ErrorBoundary>
                  <React.Suspense fallback={<LoadingFallback name="Catalog MFE" />}>
                    <CatalogApp />
                  </React.Suspense>
                </ErrorBoundary>
              }
            />
            <Route
              path="/catalog"
              element={<Navigate to="/" replace />}
            />
            <Route
              path="/cart"
              element={
                <ErrorBoundary>
                  <React.Suspense fallback={<LoadingFallback name="Cart MFE" />}>
                    <CartApp />
                  </React.Suspense>
                </ErrorBoundary>
              }
            />
            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </main>

        {/* Mechanism 7: Global MFE Data-Sharing Toolbox Inspector */}
        <InspectorBar />
      </div>
    </BrowserRouter>
  );
}
