import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { ShoppingCart, Star, Check, Eye } from 'lucide-react';
import {
  Product,
  addToCart,
  dispatchCartItemAdded,
  getStoredCurrency,
  subscribeToCurrencyChanged,
  formatPrice,
  Currency,
  saveRecentProduct
} from '@mfe/shared';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelectProduct }) => {
  const dispatch = useDispatch();
  const [currency, setCurrency] = useState<Currency>(getStoredCurrency());
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    // 3️⃣ Cookies: subscribe to currency change events
    const unsubscribe = subscribeToCurrencyChanged((newCurrency) => {
      setCurrency(newCurrency);
    });
    return () => unsubscribe();
  }, []);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();

    // 6️⃣ Shared Redux State: dispatch action
    dispatch(addToCart(product));

    // 5️⃣ Custom Events: dispatch window event
    dispatchCartItemAdded(product, 'Catalog-MFE');

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1400);
  };

  const handleCardClick = () => {
    // 2️⃣ sessionStorage: record recently viewed product
    saveRecentProduct(product);
    onSelectProduct(product);
  };

  return (
    <div className="product-card" onClick={handleCardClick} data-testid={`product-card-${product.id}`}>
      <div className="product-image-container">
        <img
          src={product.image}
          alt={product.name}
          className="product-image"
          loading="lazy"
          onError={(e) => {
            // Fallback placeholder if offline or image failed
            (e.target as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%231f2937"/><text x="50%" y="50%" fill="%239ca3af" font-size="16" font-family="sans-serif" text-anchor="middle" dominant-baseline="middle">${encodeURIComponent(product.name)}</text></svg>`;
          }}
        />
        <span className="product-category-badge">{product.category}</span>
      </div>

      <div className="product-body">
        <div className="product-rating">
          <Star size={14} fill="#f59e0b" color="#f59e0b" />
          <span>{product.rating.rate.toFixed(1)}</span>
          <span className="product-rating-count">({product.rating.count})</span>
        </div>

        <h3 className="product-name" title={product.name}>{product.name}</h3>
        <p className="product-description">{product.description}</p>

        <div className="product-footer">
          <div className="product-price-block">
            <span className="product-price-label">Price</span>
            <span className="product-price" data-testid={`product-price-${product.id}`}>
              {formatPrice(product.price, currency)}
            </span>
          </div>

          <button
            type="button"
            className={`btn-add-cart ${isAdded ? 'added' : ''}`}
            onClick={handleAddToCart}
            aria-label={`Add ${product.name} to Cart`}
            data-testid={`add-to-cart-btn-${product.id}`}
          >
            {isAdded ? (
              <>
                <Check size={16} />
                <span>Added!</span>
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
  );
};
