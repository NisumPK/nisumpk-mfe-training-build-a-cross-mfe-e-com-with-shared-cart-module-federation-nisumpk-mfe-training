import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Database,
  Clock,
  Cookie as CookieIcon,
  Link2,
  Radio,
  Layers,
  ChevronDown,
  ChevronUp,
  Trash2,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import {
  RootState,
  loadCartFromStorage,
  clearCartFromStorage,
  getRecentProduct,
  getCheckoutStep,
  getStoredCurrency,
  setStoredCurrency,
  getCartSessionId,
  subscribeToCartItemAdded,
  subscribeToCartItemRemoved,
  subscribeToCartCleared,
  subscribeToCurrencyChanged,
  setQueryParam,
  clearCart,
  EventLogItem
} from '@mfe/shared';

interface ToolboxInspectorProps {
  isOpen: boolean;
  onToggle: () => void;
}

type TabType = 'local' | 'session' | 'cookies' | 'query' | 'events' | 'redux';

export const ToolboxInspector: React.FC<ToolboxInspectorProps> = ({ isOpen, onToggle }) => {
  const dispatch = useDispatch();
  const reduxCartState = useSelector((state: RootState) => state.cart);

  const [activeTab, setActiveTab] = useState<TabType>('redux');
  const [eventLogs, setEventLogs] = useState<EventLogItem[]>([]);
  const [localCart, setLocalCart] = useState<any[]>([]);
  const [sessionProduct, setSessionProduct] = useState<any>(null);
  const [sessionStep, setSessionStep] = useState<string>('cart');
  const [activeCurrency, setActiveCurrency] = useState<string>('USD');
  const [sessionId, setSessionId] = useState<string>('');
  const [rawCookies, setRawCookies] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Poll / refresh storage values whenever tab is open or cart changes
  useEffect(() => {
    setLocalCart(loadCartFromStorage());
    setSessionProduct(getRecentProduct());
    setSessionStep(getCheckoutStep());
    setActiveCurrency(getStoredCurrency());
    setSessionId(getCartSessionId());
    setRawCookies(typeof document !== 'undefined' ? document.cookie : '');
  }, [reduxCartState, isOpen, activeTab]);

  // Capture live Custom Events for the inspector log
  useEffect(() => {
    const unsubAdded = subscribeToCartItemAdded((detail) => {
      setEventLogs((prev) => [
        {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toLocaleTimeString(),
          name: 'cart:item-added',
          payload: detail.product,
          source: detail.source
        },
        ...prev.slice(0, 19)
      ]);
    });

    const unsubRemoved = subscribeToCartItemRemoved((detail) => {
      setEventLogs((prev) => [
        {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toLocaleTimeString(),
          name: 'cart:item-removed',
          payload: { id: detail.id },
          source: detail.source
        },
        ...prev.slice(0, 19)
      ]);
    });

    const unsubCleared = subscribeToCartCleared((detail) => {
      setEventLogs((prev) => [
        {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toLocaleTimeString(),
          name: 'cart:cleared',
          payload: {},
          source: detail.source
        },
        ...prev.slice(0, 19)
      ]);
    });

    const unsubCurrency = subscribeToCurrencyChanged((currency) => {
      setActiveCurrency(currency);
    });

    return () => {
      unsubAdded();
      unsubRemoved();
      unsubCleared();
      unsubCurrency();
    };
  }, []);

  const handleCopyJSON = (data: any) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const handleClearLocalStorage = () => {
    clearCartFromStorage();
    dispatch(clearCart());
    setLocalCart([]);
  };

  const handleClearSessionStorage = () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.clear();
      setSessionProduct(null);
      setSessionStep('cart');
    }
  };

  return (
    <aside
      className="inspector-dock"
      style={{
        transform: isOpen ? 'translateY(0)' : 'translateY(calc(100% - 42px))'
      }}
      aria-label="Data Sharing Toolbox Inspector"
      data-testid="toolbox-inspector"
    >
      {/* Top Bar with Tabs and Toggle */}
      <div className="inspector-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
            DATA-SHARING TOOLBOX
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>| Live Inspector</span>
        </div>

        <div className="inspector-tabs" role="tablist">
          <button
            type="button"
            className={`inspector-tab ${activeTab === 'redux' ? 'active' : ''}`}
            onClick={() => { setActiveTab('redux'); if (!isOpen) onToggle(); }}
            data-testid="tab-redux"
          >
            <Layers size={13} />
            <span>6️⃣ Shared Redux ({reduxCartState.totalItems})</span>
          </button>

          <button
            type="button"
            className={`inspector-tab ${activeTab === 'local' ? 'active' : ''}`}
            onClick={() => { setActiveTab('local'); if (!isOpen) onToggle(); }}
            data-testid="tab-localstorage"
          >
            <Database size={13} />
            <span>1️⃣ localStorage ({localCart.length})</span>
          </button>

          <button
            type="button"
            className={`inspector-tab ${activeTab === 'session' ? 'active' : ''}`}
            onClick={() => { setActiveTab('session'); if (!isOpen) onToggle(); }}
            data-testid="tab-sessionstorage"
          >
            <Clock size={13} />
            <span>2️⃣ sessionStorage</span>
          </button>

          <button
            type="button"
            className={`inspector-tab ${activeTab === 'cookies' ? 'active' : ''}`}
            onClick={() => { setActiveTab('cookies'); if (!isOpen) onToggle(); }}
            data-testid="tab-cookies"
          >
            <CookieIcon size={13} />
            <span>3️⃣ Cookies ({activeCurrency})</span>
          </button>

          <button
            type="button"
            className={`inspector-tab ${activeTab === 'query' ? 'active' : ''}`}
            onClick={() => { setActiveTab('query'); if (!isOpen) onToggle(); }}
            data-testid="tab-query"
          >
            <Link2 size={13} />
            <span>4️⃣ Query Params</span>
          </button>

          <button
            type="button"
            className={`inspector-tab ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => { setActiveTab('events'); if (!isOpen) onToggle(); }}
            data-testid="tab-events"
          >
            <Radio size={13} />
            <span>5️⃣ Custom Events ({eventLogs.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggle}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '0.2rem'
          }}
          aria-label={isOpen ? 'Collapse Inspector' : 'Expand Inspector'}
        >
          {isOpen ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
        </button>
      </div>

      {/* Expanded Content Panel */}
      {isOpen && (
        <div className="inspector-content-panel">
          {/* TAB 6: Shared Redux */}
          {activeTab === 'redux' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--accent-indigo)' }}>
                  State: <code>store.getState().cart</code> (Shared across Host, Catalog MFE & Cart MFE via Module Federation)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyJSON(reduxCartState)}
                  style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
                >
                  {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                </button>
              </div>
              <pre className="json-dump">{JSON.stringify(reduxCartState, null, 2)}</pre>
            </div>
          )}

          {/* TAB 1: localStorage */}
          {activeTab === 'local' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--accent-emerald)' }}>
                  Key: <code>localStorage.getItem('cart')</code> — Persists cart across browser sessions & refreshes
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={handleClearLocalStorage}
                    style={{ background: 'rgba(244,63,94,0.2)', border: '1px solid rgba(244,63,94,0.4)', color: '#f87171', padding: '0.2rem 0.5rem', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    <Trash2 size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                    Clear localStorage
                  </button>
                </div>
              </div>
              <pre className="json-dump">{JSON.stringify(localCart, null, 2)}</pre>
            </div>
          )}

          {/* TAB 2: sessionStorage */}
          {activeTab === 'session' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--accent-cyan)' }}>
                  Keys: <code>sessionStorage['recentProduct']</code> & <code>sessionStorage['checkoutStep']</code>
                </span>
                <button
                  type="button"
                  onClick={handleClearSessionStorage}
                  style={{ background: 'rgba(244,63,94,0.2)', border: '1px solid rgba(244,63,94,0.4)', color: '#f87171', padding: '0.2rem 0.5rem', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Clear sessionStorage
                </button>
              </div>
              <pre className="json-dump">
                {JSON.stringify({
                  recentProduct: sessionProduct,
                  checkoutStep: sessionStep
                }, null, 2)}
              </pre>
            </div>
          )}

          {/* TAB 3: Cookies */}
          {activeTab === 'cookies' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--accent-amber)' }}>
                  Cookies: <code>currency</code> and <code>cartSessionId</code> shared with server and across MFEs
                </span>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  {(['USD', 'EUR', 'GBP', 'JPY'] as const).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => { setStoredCurrency(curr); setActiveCurrency(curr); }}
                      style={{
                        background: activeCurrency === curr ? 'var(--accent-amber)' : 'rgba(255,255,255,0.08)',
                        color: activeCurrency === curr ? '#000' : '#fff',
                        border: 'none',
                        padding: '0.15rem 0.45rem',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        fontSize: '0.75rem'
                      }}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>
              <pre className="json-dump">
                {JSON.stringify({
                  parsed: {
                    currency: activeCurrency,
                    cartSessionId: sessionId
                  },
                  rawDocumentCookie: rawCookies
                }, null, 2)}
              </pre>
            </div>
          )}

          {/* TAB 4: Query Parameters */}
          {activeTab === 'query' && (
            <div>
              <div style={{ marginBottom: '0.5rem', color: 'var(--primary)' }}>
                Active URL Query String: <code>{typeof window !== 'undefined' ? window.location.search || '(none)' : ''}</code>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setQueryParam('coupon', 'SAVE10')}
                  style={{ background: 'rgba(99,102,241,0.2)', border: '1px solid var(--border-highlight)', color: '#c7d2fe', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Set ?coupon=SAVE10
                </button>
                <button
                  type="button"
                  onClick={() => setQueryParam('productId', '2')}
                  style={{ background: 'rgba(99,102,241,0.2)', border: '1px solid var(--border-highlight)', color: '#c7d2fe', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Set ?productId=2
                </button>
                <button
                  type="button"
                  onClick={() => { setQueryParam('coupon', null); setQueryParam('productId', null); }}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: '#9ca3af', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Clear Query Params
                </button>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Query parameters enable deep-linking and bookmarkable states across micro frontends (e.g. sharing a product detail page or pre-applied promo code).
              </div>
            </div>
          )}

          {/* TAB 5: Custom Events */}
          {activeTab === 'events' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--accent-cyan)' }}>
                  Window Event Bus: Real-time broadcast channel between independent MFEs
                </span>
                <button
                  type="button"
                  onClick={() => setEventLogs([])}
                  style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
                >
                  Clear Log
                </button>
              </div>

              {eventLogs.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', padding: '1rem', textAlign: 'center' }}>
                  No custom events recorded yet. Click "Add to Cart" or remove an item to trigger events!
                </div>
              ) : (
                <div className="event-feed-list">
                  {eventLogs.map((log) => (
                    <div key={log.id} className="event-feed-item">
                      <span style={{ color: 'var(--text-muted)' }}>[{log.timestamp}]</span>
                      <strong style={{ color: 'var(--accent-cyan)' }}>{log.name}</strong>
                      <span style={{ color: 'var(--accent-emerald)', fontSize: '0.7rem' }}>from {log.source}</span>
                      <span style={{ color: '#c7d2fe', marginLeft: 'auto' }}>
                        {JSON.stringify(log.payload)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
export default ToolboxInspector;
