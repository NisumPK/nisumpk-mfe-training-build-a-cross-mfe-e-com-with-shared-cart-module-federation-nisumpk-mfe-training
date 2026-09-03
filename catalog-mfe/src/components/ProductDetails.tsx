import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { X, ShoppingCart, Star, Check, ShieldCheck, Zap } from 'lucide-react';
import {
  Product,
  addToCart,
  dispatchCartItemAdded,
  getStoredCurrency,
  formatPrice,
  Currency,
  saveRecentProduct,
  setQueryParam
} from '@mfe/shared';

interface ProductDetailsProps {
  product: Product;
  onClose: () => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({ product, onClose }) => {
  const dispatch = useDispatch();
  const [currency] = useState<Currency>(getStoredCurrency());
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    // 2️⃣ sessionStorage: Save viewed product into session storage
    saveRecentProduct(product);
    // 4️⃣ Query Parameters: reflect in URL
    setQueryParam('productId', product.id.toString());

    return () => {
      setQueryParam('productId', null);
    };
  }, [product]);

  const handleAddToCart = () => {
    // 6️⃣ Shared Redux State: dispatch action
    dispatch(addToCart(product));

    // 5️⃣ Custom Events: dispatch event
    dispatchCartItemAdded(product, 'Catalog-MFE');

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1400);
  };

  return (
    <div className="modal-overlay" onClick={onClose} data-testid="product-details-modal">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close modal"
          data-testid="modal-close-btn"
        >
          <X size={18} />
        </button>

        <div className="modal-image-col">
          <img
            src={product.image}
            alt={product.name}
            className="modal-image"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="%231f2937"/><text x="50%" y="50%" fill="%239ca3af" font-size="18" font-family="sans-serif" text-anchor="middle" dominant-baseline="middle">${encodeURIComponent(product.name)}</text></svg>`;
            }}
          />
        </div>

        <div className="modal-details-col">
          <div className="modal-badge-row">
            <span className="product-category-badge">{product.category}</span>
            <div className="product-rating">
              <Star size={14} fill="#f59e0b" color="#f59e0b" />
              <span>{product.rating.rate.toFixed(1)}</span>
              <span className="product-rating-count">({product.rating.count} reviews)</span>
            </div>
          </div>

          <h2 className="modal-title">{product.name}</h2>
          <p className="modal-desc">{product.description}</p>

          <div className="modal-session-notice">
            <Zap size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
            <strong>sessionStorage Synced:</strong> Saved to <code>sessionStorage['recentProduct']</code>
          </div>

          {product.features && product.features.length > 0 && (
            <div className="modal-features">
              <h4 className="modal-features-title">Key Highlights</h4>
              <ul className="modal-features-list">
                {product.features.map((feat, index) => (
                  <li key={index} className="modal-features-item">
                    <ShieldCheck size={14} color="#10b981" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="product-footer">
            <div className="product-price-block">
              <span className="product-price-label">Price</span>
              <span className="product-price">
                {formatPrice(product.price, currency)}
              </span>
            </div>

            <button
              type="button"
              className={`btn-add-cart ${isAdded ? 'added' : ''}`}
              onClick={handleAddToCart}
              data-testid="modal-add-to-cart-btn"
            >
              {isAdded ? (
                <>
                  <Check size={16} />
                  <span>Added to Cart!</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={16} />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProductDetails;
