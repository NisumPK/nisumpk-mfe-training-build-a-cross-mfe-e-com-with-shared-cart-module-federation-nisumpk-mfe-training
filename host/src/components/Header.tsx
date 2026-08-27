import React, { useState, useEffect, Suspense, lazy } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Layers, Globe, Terminal, Wifi, WifiOff } from 'lucide-react';
import {
  Currency,
  getStoredCurrency,
  setStoredCurrency,
  subscribeToCurrencyChanged
} from '@mfe/shared';
import ErrorBoundary from './ErrorBoundary';

// Lazy load remote CartBadge from Cart MFE
const RemoteCartBadge = lazy(() => import('cart/CartBadge'));

interface HeaderProps {
  onToggleInspector: () => void;
  isInspectorOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleInspector, isInspectorOpen }) => {
  const navigate = useNavigate();
  const [currency, setCurrency] = useState<Currency>(getStoredCurrency());
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    // 3️⃣ Cookies: subscribe to currency change
    const unsub = subscribeToCurrencyChanged(setCurrency);

    // Online/Offline status (Bonus 4)
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      unsub();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCurr = e.target.value as Currency;
    setStoredCurrency(newCurr);
    setCurrency(newCurr);
  };

  return (
    <header className="shell-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <NavLink to="/" className="brand-section">
          <div className="brand-logo-icon">
            <Layers size={20} />
          </div>
          <div>
            <div className="brand-title">NEXUS</div>
          </div>
          <span className="brand-badge">MFE Shell</span>
        </NavLink>

        <nav className="shell-nav" aria-label="Main Navigation">
          <NavLink
            to="/catalog"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            data-testid="nav-catalog-link"
          >
            Catalog
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            data-testid="nav-cart-link"
          >
            Shopping Cart
          </NavLink>
        </nav>
      </div>

      <div className="header-actions">
        {/* Offline / Online indicator (Bonus 4) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          fontSize: '0.75rem',
          color: isOnline ? 'var(--accent-emerald)' : 'var(--accent-rose)'
        }}>
          {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{isOnline ? 'Online' : 'Offline (Cached)'}</span>
        </div>

        {/* 3️⃣ Cookies: Currency selector */}
        <div className="currency-select-wrapper" title="Currency saved in document.cookie">
          <Globe size={14} />
          <select
            value={currency}
            onChange={handleCurrencyChange}
            className="currency-select"
            aria-label="Select Currency"
            data-testid="header-currency-select"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="JPY">JPY (¥)</option>
          </select>
        </div>

        {/* Remote CartBadge loaded via Module Federation */}
        <ErrorBoundary mfeName="cart/CartBadge" fallbackPort={5002}>
          <Suspense fallback={<div style={{ width: '80px', height: '32px' }} />}>
            <RemoteCartBadge onClick={() => navigate('/cart')} />
          </Suspense>
        </ErrorBoundary>

        {/* Live Toolbox Inspector Dock Toggle */}
        <button
          type="button"
          className="btn-toggle-inspector"
          onClick={onToggleInspector}
          aria-expanded={isInspectorOpen}
          data-testid="toggle-inspector-btn"
        >
          <Terminal size={14} />
          <span>{isInspectorOpen ? 'Hide Toolbox' : 'Toolbox Inspector'}</span>
        </button>
      </div>
    </header>
  );
};
export default Header;
