import React from 'react';
import type { Currency, Product } from '@mfe-ecommerce/shared';
import { formatPrice } from '@mfe-ecommerce/shared';

interface ProductDetailProps {
  product: Product;
  currency: Currency;
  onAddToCart: (product: Product) => void;
  onBack: () => void;
}

export function ProductDetail({ product, currency, onAddToCart, onBack }: ProductDetailProps) {
  return (
    <div className="product-detail" data-testid="product-detail">
      <button type="button" className="btn btn--ghost" onClick={onBack}>
        ← Back to catalog
      </button>
      <div className="product-detail__layout">
        <img src={product.image} alt={product.name} className="product-detail__image" />
        <div>
          <span className="product-card__category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-detail__price">{formatPrice(product.price, currency)}</p>
          <p>{product.description}</p>
          <p className="product-detail__hint">
            Opened via query parameter <code>?productId={product.id}</code>
          </p>
          <button
            type="button"
            className="btn btn--primary"
            data-testid={`add-to-cart-detail-${product.id}`}
            onClick={() => onAddToCart(product)}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
