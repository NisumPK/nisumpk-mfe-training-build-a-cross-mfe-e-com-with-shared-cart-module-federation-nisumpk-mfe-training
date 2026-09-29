import React from 'react';
import type { Product } from '@mfe-ecommerce/shared';

interface ProductCardProps {
  product: Product;
  priceLabel: string;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
}

export function ProductCard({ product, priceLabel, onAddToCart, onViewDetails }: ProductCardProps) {
  return (
    <article className="product-card" data-testid={`product-${product.id}`}>
      <button
        type="button"
        className="product-card__media"
        onClick={() => onViewDetails(product)}
        aria-label={`View details for ${product.name}`}
      >
        <img src={product.image} alt={product.name} loading="lazy" />
      </button>
      <div className="product-card__body">
        <span className="product-card__category">{product.category}</span>
        <h2>{product.name}</h2>
        <p className="product-card__desc">{product.description}</p>
        <div className="product-card__footer">
          <span className="product-card__price">{priceLabel}</span>
          <div className="product-card__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => onViewDetails(product)}
            >
              Details
            </button>
            <button
              type="button"
              className="btn btn--primary"
              data-testid={`add-to-cart-${product.id}`}
              onClick={() => onAddToCart(product)}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
