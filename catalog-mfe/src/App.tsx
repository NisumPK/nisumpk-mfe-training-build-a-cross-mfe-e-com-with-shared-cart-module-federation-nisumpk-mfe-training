import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ShoppingBag, Globe, Info } from 'lucide-react';
import {
  RootState,
  Currency,
  getStoredCurrency,
  setStoredCurrency,
  subscribeToCurrencyChanged
} from '@mfe/shared';
import { Catalog } from './components/Catalog';

export const App: React.FC = () => {
  const [currency, setCurrency] = useState<Currency>(getStoredCurrency());
  const cartItemsCount = useSelector((state: RootState) => state.cart.totalItems);

  useEffect(() => {
    const unsub = subscribeToCurrencyChanged(setCurrency);
    return () => unsub();
  }, []);

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCurr = e.target.value as Currency;
    setStoredCurrency(newCurr);
    setCurrency(newCurr);
  };

  return (
    <div className="standalone-app">
      {/* Standalone Header */}
      <header style={{
        background: '#111827',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{
            background: 'linear-gradient(135deg, #06b6d4, #6366f1)',
            color: '#fff',
            fontSize: '0.75rem',
            fontWeight: 700,
            padding: '0.25rem 0.5rem',
            borderRadius: '4px'
          }}>
            MFE REMOTE
          </span>
          <span style={{ fontWeight: 600, color: '#f9fafb' }}>Catalog MFE (Standalone :5001)</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#9ca3af', fontSize: '0.85rem' }}>
            <Globe size={14} />
            <span>Currency:</span>
            <select
              value={currency}
              onChange={handleCurrencyChange}
              style={{
                background: '#1f2937',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                borderRadius: '4px',
                padding: '0.2rem 0.4rem',
                fontSize: '0.8rem'
              }}
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="JPY">JPY (¥)</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#a5b4fc', fontSize: '0.85rem' }}>
            <ShoppingBag size={16} />
            <span>Cart Items: <strong>{cartItemsCount}</strong></span>
          </div>
        </div>
      </header>

      {/* Notice */}
      <div style={{
        background: 'rgba(99, 102, 241, 0.1)',
        borderBottom: '1px solid rgba(99, 102, 241, 0.2)',
        padding: '0.5rem 1.5rem',
        fontSize: '0.8rem',
        color: '#c7d2fe',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        <Info size={14} />
        <span>Running as an independent micro frontend. When mounted by Host, this catalog shares the unified Redux store and event bus seamlessly.</span>
      </div>

      <main>
        <Catalog />
      </main>
    </div>
  );
};
export default App;
