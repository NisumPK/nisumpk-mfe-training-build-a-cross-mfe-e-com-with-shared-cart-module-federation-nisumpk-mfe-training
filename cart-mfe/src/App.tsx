import React, { useState, useEffect } from 'react';
import { ShoppingBag, Globe, Info } from 'lucide-react';
import {
  Currency,
  getStoredCurrency,
  setStoredCurrency,
  subscribeToCurrencyChanged
} from '@mfe/shared';
import { Cart } from './components/Cart';

export const App: React.FC = () => {
  const [currency, setCurrency] = useState<Currency>(getStoredCurrency());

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
            background: 'linear-gradient(135deg, #ec4899, #f43f5e)',
            color: '#fff',
            fontSize: '0.75rem',
            fontWeight: 700,
            padding: '0.25rem 0.5rem',
            borderRadius: '4px'
          }}>
            MFE REMOTE
          </span>
          <span style={{ fontWeight: 600, color: '#f9fafb' }}>Shopping Cart MFE (Standalone :5002)</span>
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
        </div>
      </header>

      {/* Notice */}
      <div style={{
        background: 'rgba(236, 72, 153, 0.1)',
        borderBottom: '1px solid rgba(236, 72, 153, 0.2)',
        padding: '0.5rem 1.5rem',
        fontSize: '0.8rem',
        color: '#fbcfe8',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        <Info size={14} />
        <span>Running as an independent micro frontend. When mounted by Host, this cart seamlessly reads the unified Redux store and listens to cross-MFE custom events.</span>
      </div>

      <main>
        <Cart onNavigateToCatalog={() => window.open('http://localhost:5001', '_blank')} />
      </main>
    </div>
  );
};
export default App;
