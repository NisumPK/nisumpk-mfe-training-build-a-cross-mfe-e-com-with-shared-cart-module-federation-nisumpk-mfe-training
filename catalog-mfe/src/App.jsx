import React, { useState } from 'react';
import { useDispatch, useStore, Provider } from 'react-redux';
import { store as localStore } from './store/store';
import { addToCart } from './store/cartSlice';
import { products } from './data/products';
import './App.css';

function CatalogContent() {
  const dispatch = useDispatch();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const categories = ['All', 'Audio', 'Electronics', 'Wearables', 'Gaming'];

  const filteredProducts = products.filter((prod) => {
    const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
    const matchesSearch =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddToCart = (product, e) => {
    if (e) e.stopPropagation();
    dispatch(addToCart(product));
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
            <div className="product-image-container" onClick={() => setSelectedProduct(product)}>
              <img src={product.image} alt={product.name} className="product-image" />
              <span className="product-category-badge">{product.category}</span>
            </div>
            <div className="product-details">
              <div className="product-rating">
                <span className="stars">★ {product.rating}</span>
                <span className="reviews">({product.reviewsCount})</span>
              </div>
              <h3 className="product-name" onClick={() => setSelectedProduct(product)}>
                {product.name}
              </h3>
              <p className="product-description">{product.description}</p>
              <div className="product-footer">
                <span className="product-price">${product.price.toFixed(2)}</span>
                <div className="card-actions">
                  <button
                    className="btn-secondary"
                    onClick={() => setSelectedProduct(product)}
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
                <p className="modal-price">${selectedProduct.price.toFixed(2)}</p>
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
                  Add to Cart - ${selectedProduct.price.toFixed(2)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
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
