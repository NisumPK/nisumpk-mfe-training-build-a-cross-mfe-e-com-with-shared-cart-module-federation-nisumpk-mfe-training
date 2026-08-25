import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { getCookie, setCookie, initCookies } from '../utils/cookieUtils';
import './InspectorBar.css';

export default function InspectorBar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  
  // State variables for inspector values
  const [localData, setLocalData] = useState('');
  const [sessionData, setSessionData] = useState('');
  const [cookiesData, setCookiesData] = useState({ currency: 'USD', cartSessionId: '' });
  const [queryParams, setQueryParams] = useState('');
  const [eventLogs, setEventLogs] = useState([]);

  const reduxCart = useSelector((state) => state.cart || { items: [], totalItems: 0, totalPrice: 0 });

  const refreshInspectorData = () => {
    initCookies();
    setLocalData(localStorage.getItem('mfe_cart_data') || 'Empty');
    setSessionData(sessionStorage.getItem('mfe_recent_product') || 'None');
    setCookiesData({
      currency: getCookie('currency') || 'USD',
      cartSessionId: getCookie('cartSessionId') || 'None',
    });
    setQueryParams(window.location.search || 'None');
  };

  useEffect(() => {
    refreshInspectorData();

    const handleItemAdded = (e) => {
      const newLog = {
        name: 'cart:item-added',
        detail: e.detail?.product?.name || 'Item',
        time: new Date().toLocaleTimeString(),
      };
      setEventLogs((prev) => [newLog, ...prev.slice(0, 4)]);
      refreshInspectorData();
    };

    const handleCookieChanged = () => {
      refreshInspectorData();
    };

    window.addEventListener('cart:item-added', handleItemAdded);
    window.addEventListener('cookie:changed', handleCookieChanged);
    window.addEventListener('storage', refreshInspectorData);

    return () => {
      window.removeEventListener('cart:item-added', handleItemAdded);
      window.removeEventListener('cookie:changed', handleCookieChanged);
      window.removeEventListener('storage', refreshInspectorData);
    };
  }, []);

  const handleCurrencyChange = (newCurrency) => {
    setCookie('currency', newCurrency);
    refreshInspectorData();
  };

  const applyQueryParam = (paramStr) => {
    const newUrl = `${window.location.pathname}${paramStr}`;
    window.history.pushState({}, '', newUrl);
    setQueryParams(paramStr);
    window.dispatchEvent(new Event('popstate'));
  };

  const clearLocalStorage = () => {
    localStorage.removeItem('mfe_cart_data');
    refreshInspectorData();
    window.location.reload();
  };

  const clearSessionStorage = () => {
    sessionStorage.removeItem('mfe_recent_product');
    refreshInspectorData();
  };

  return (
    <div className="inspector-container">
      <button className="inspector-toggle-btn" onClick={() => setIsOpen(!isOpen)}>
        <span>🔍 MFE Data-Sharing Inspector</span>
        <span>{isOpen ? '▼' : '▲'}</span>
      </button>

      {isOpen && (
        <div className="inspector-panel">
          <div className="inspector-header">
            <div className="inspector-title">
              ⚡ Cross-MFE Data-Sharing Toolbox (6 Mechanisms)
            </div>
            <div className="inspector-tabs">
              {['all', 'storage', 'cookies', 'params', 'events', 'redux'].map((tab) => (
                <button
                  key={tab}
                  className={`inspector-tab-btn ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="inspector-content">
            <div className="inspector-grid">
              {/* 1. localStorage */}
              {(activeTab === 'all' || activeTab === 'storage') && (
                <div className="inspector-card">
                  <div className="inspector-card-title">
                    <span>1. localStorage (Cart State)</span>
                    <span className="inspector-badge">Persistent</span>
                  </div>
                  <div className="inspector-code">{localData}</div>
                  <div className="inspector-actions">
                    <button className="inspector-action-btn" onClick={clearLocalStorage}>
                      Clear localStorage
                    </button>
                  </div>
                </div>
              )}

              {/* 2. sessionStorage */}
              {(activeTab === 'all' || activeTab === 'storage') && (
                <div className="inspector-card">
                  <div className="inspector-card-title">
                    <span>2. sessionStorage (Viewed Product)</span>
                    <span className="inspector-badge">Session Only</span>
                  </div>
                  <div className="inspector-code">{sessionData}</div>
                  <div className="inspector-actions">
                    <button className="inspector-action-btn" onClick={clearSessionStorage}>
                      Clear sessionStorage
                    </button>
                  </div>
                </div>
              )}

              {/* 3. Cookies */}
              {(activeTab === 'all' || activeTab === 'cookies') && (
                <div className="inspector-card">
                  <div className="inspector-card-title">
                    <span>3. Cookies (Currency & Session)</span>
                    <span className="inspector-badge">Shared</span>
                  </div>
                  <div style={{ marginBottom: '0.4rem' }}>
                    <strong>Session ID:</strong> <code>{cookiesData.cartSessionId}</code>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <strong>Currency Preference:</strong>
                    <select
                      className="inspector-select"
                      value={cookiesData.currency}
                      onChange={(e) => handleCurrencyChange(e.target.value)}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* 4. Query Parameters */}
              {(activeTab === 'all' || activeTab === 'params') && (
                <div className="inspector-card">
                  <div className="inspector-card-title">
                    <span>4. Query Parameters (Deeplinks)</span>
                    <span className="inspector-badge">Bookmarkable</span>
                  </div>
                  <div>Current Query: <code>{queryParams}</code></div>
                  <div className="inspector-actions">
                    <button className="inspector-action-btn" onClick={() => applyQueryParam('?productId=prod-2')}>
                      ?productId=prod-2
                    </button>
                    <button className="inspector-action-btn" onClick={() => applyQueryParam('?coupon=SAVE10')}>
                      ?coupon=SAVE10
                    </button>
                    <button className="inspector-action-btn" onClick={() => applyQueryParam('?coupon=DISCOUNT20')}>
                      ?coupon=DISCOUNT20
                    </button>
                    <button className="inspector-action-btn" onClick={() => applyQueryParam('')}>
                      Clear Query
                    </button>
                  </div>
                </div>
              )}

              {/* 5. Custom Events */}
              {(activeTab === 'all' || activeTab === 'events') && (
                <div className="inspector-card">
                  <div className="inspector-card-title">
                    <span>5. Custom Events (`cart:item-added`)</span>
                    <span className="inspector-badge">Loose Coupling</span>
                  </div>
                  <div className="event-log-list">
                    {eventLogs.length === 0 ? (
                      <div style={{ color: '#64748b', fontSize: '0.78rem' }}>No events captured yet. Click "Add to Cart"!</div>
                    ) : (
                      eventLogs.map((log, idx) => (
                        <div key={idx} className="event-log-item">
                          <span><strong className="event-name">{log.name}</strong>: {log.detail}</span>
                          <span className="event-time">{log.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 6. Shared Redux State */}
              {(activeTab === 'all' || activeTab === 'redux') && (
                <div className="inspector-card">
                  <div className="inspector-card-title">
                    <span>6. Shared Redux State (Module Federation)</span>
                    <span className="inspector-badge">Synchronous</span>
                  </div>
                  <div>
                    <strong>Total Items:</strong> {reduxCart.totalItems} | <strong>Total Price:</strong> ${reduxCart.totalPrice}
                  </div>
                  <div className="inspector-code">
                    {JSON.stringify(reduxCart.items, null, 2)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
