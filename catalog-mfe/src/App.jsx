import React, { useState, useEffect } from 'react';
import { useDispatch, useStore, Provider } from 'react-redux';
import { store as localStore } from './store/store';
import { addToCart } from './store/cartSlice';
import { products } from './data/products';
import { formatCurrency, getCookie, initCookies } from './utils/cookieUtils';
import InspectorBar from './components/InspectorBar';
import './App.css';

function CatalogContent() {
  const dispatch = useDispatch();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [recentProduct, setRecentProduct] = useState(null);
  const [currency, setCurrency] = useState('USD');

  const categories = ['All', 'Audio', 'Electronics', 'Wearables', 'Gaming'];

  // Initialize cookies & check query params & sessionStorage
  useEffect(() => {
    initCookies();
    setCurrency(getCookie('currency') || 'USD');

    // Load recent product from sessionStorage
    const storedRecent = sessionStorage.getItem('mfe_recent_product');
    if (storedRecent) {
      try {
        setRecentProduct(JSON.parse(storedRecent));
      } catch (e) {}
    }

    // Check query params for ?productId=X
    const checkQueryParams = () => {
      const searchParams = new URLSearchParams(window.location.search);
      const prodId = searchParams.get('productId') || searchParams.get('product');
      if (prodId) {
        const found = products.find((p) => p.id === prodId);
        if (found) {
          setSelectedProduct(found);
          sessionStorage.setItem('mfe_recent_product', JSON.stringify(found));
          setRecentProduct(found);
        }
      }
    };

    checkQueryParams();

    // Listeners for cookie and url changes
    const handleCookieChange = () => {
      setCurrency(getCookie('currency') || 'USD');
    };

    window.addEventListener('cookie:changed', handleCookieChange);
    window.addEventListener('popstate', checkQueryParams);

    return () => {
      window.removeEventListener('cookie:changed', handleCookieChange);
      window.removeEventListener('popstate', checkQueryParams);
    };
  }, []);

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    sessionStorage.setItem('mfe_recent_product', JSON.stringify(product));
    setRecentProduct(product);
  };

  const filteredProducts = products.filter((prod) => {
    const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
    const matchesSearch =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddToCart = (product, e) => {
    if (e) e.stopPropagation();

    // 1. Dispatch Redux action
    dispatch(addToCart(product));

    // 2. Dispatch Custom Event (Mechanism 5)
    window.dispatchEvent(
      new CustomEvent('cart:item-added', {
        detail: { product, timestamp: Date.now() },
      })
    );

    // 3. UI Toast
    setToastMessage(`Added "${product.name}" to cart!`);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  return (
    <div className="catalog-container">
      {toastMessage && (
        <div className="catalog-toast">
          <span>✓</span>
          {toastMessage}
        </div>
      )}

      <header className="catalog-header">
        <div>
          <h2 className="catalog-title">Product Catalog</h2>
          <p className="catalog-subtitle">Explore premium devices and tech accessories</p>
        </div>
        <div className="catalog-search">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
      </header>

      {/* Mechanism 2: sessionStorage Banner */}
      {recentProduct && (
        <div style={{
          background: 'rgba(99, 102, 241, 0.15)',
          border: '1px solid rgba(129, 140, 248, 0.3)',
          borderRadius: '0.75rem',
          padding: '0.65rem 1rem',
          marginBottom: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.85rem'
        }}>
          <div>
            ⏱️ <strong>Recently Viewed (sessionStorage):</strong> {recentProduct.name} - {formatCurrency(recentProduct.price, currency)}
          </div>
          <button
            onClick={() => handleProductSelect(recentProduct)}
            className="btn-secondary"
            style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
          >
            View Again
          </button>
        </div>
      )}

      <div className="category-pills">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`pill-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="products-grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-image-container" onClick={() => handleProductSelect(product)}>
              <img src={product.image} alt={product.name} className="product-image" />
              <span className="product-category-badge">{product.category}</span>
            </div>
            <div className="product-details">
              <div className="product-rating">
                <span className="stars">★ {product.rating}</span>
                <span className="reviews">({product.reviewsCount})</span>
              </div>
              <h3 className="product-name" onClick={() => handleProductSelect(product)}>
                {product.name}
              </h3>
              <p className="product-description">{product.description}</p>
              <div className="product-footer">
                <span className="product-price">{formatCurrency(product.price, currency)}</span>
                <div className="card-actions">
                  <button
                    className="btn-secondary"
                    onClick={() => handleProductSelect(product)}
                  >
                    Details
                  </button>
                  <button
                    className="btn-primary"
                    onClick={(e) => handleAddToCart(product, e)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="empty-catalog">
          <p>No products found matching your search.</p>
        </div>
      )}

      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)}>
              &times;
            </button>
            <div className="modal-body">
              <div className="modal-image-wrapper">
                <img src={selectedProduct.image} alt={selectedProduct.name} />
              </div>
              <div className="modal-info">
                <span className="product-category-badge">{selectedProduct.category}</span>
                <h2>{selectedProduct.name}</h2>
                <div className="product-rating">
                  <span className="stars">★ {selectedProduct.rating}</span>
                  <span className="reviews">({selectedProduct.reviewsCount} verified reviews)</span>
                </div>
                <p className="modal-price">{formatCurrency(selectedProduct.price, currency)}</p>
                <p className="modal-desc">{selectedProduct.description}</p>

                <div className="specs-container">
                  <h4>Key Features:</h4>
                  <ul>
                    {selectedProduct.specs.map((spec, i) => (
                      <li key={i}>{spec}</li>
                    ))}
                  </ul>
                </div>

                <button
                  className="btn-primary modal-add-btn"
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                >
                  Add to Cart - {formatCurrency(selectedProduct.price, currency)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mechanism 7: MFE Data-Sharing Toolbox Inspector */}
      <InspectorBar />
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
        <CatalogContent />
      </Provider>
    );
  }

  return <CatalogContent />;
}
