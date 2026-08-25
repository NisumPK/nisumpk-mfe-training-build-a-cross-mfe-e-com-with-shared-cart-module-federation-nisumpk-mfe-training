import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  PRODUCTS,
  addToCart,
  dispatchCartItemAdded,
  saveRecentProduct,
  formatPrice,
  getCurrency,
  getProductIdFromQuery,
  getProductById,
  selectTotalItems,
  CURRENCY_CHANGED,
  type Currency,
  type Product,
} from '@mfe-ecommerce/shared';
import { ProductCard } from './ProductCard';
import { ProductDetail } from './ProductDetail';
import { RecentProductBanner } from './RecentProductBanner';

export interface ProductListProps {
  /** Optional initial productId from host query params */
  productId?: number | null;
  onNavigateToCart?: () => void;
}

export function ProductList({ productId: productIdProp, onNavigateToCart }: ProductListProps) {
  const dispatch = useDispatch();
  const totalItems = useSelector(selectTotalItems);
  const [currency, setCurrency] = useState<Currency>(() => getCurrency());

  useEffect(() => {
    const onCurrency = (e: Event) => {
      const detail = (e as CustomEvent<{ currency: Currency }>).detail;
      setCurrency(detail?.currency ?? getCurrency());
    };
    window.addEventListener(CURRENCY_CHANGED, onCurrency);
    return () => window.removeEventListener(CURRENCY_CHANGED, onCurrency);
  }, []);

  const queryId = productIdProp ?? getProductIdFromQuery();
  const selectedProduct = queryId != null ? getProductById(queryId) : null;

  const handleAddToCart = (product: Product) => {
    // 1) Shared Redux — primary cart state across MFEs
    dispatch(addToCart(product));

    // 2) Custom Event — loose-coupled notification to Cart MFE / Host
    dispatchCartItemAdded(product);

    // 3) sessionStorage — temporary "recently viewed / added" context
    saveRecentProduct(product);
  };

  const handleViewDetails = (product: Product) => {
    saveRecentProduct(product);
    const url = new URL(window.location.href);
    url.searchParams.set('productId', String(product.id));
    window.history.pushState({}, '', url.toString());
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  if (selectedProduct) {
    return (
      <div className="catalog">
        <ProductDetail
          product={selectedProduct}
          currency={currency}
          onAddToCart={handleAddToCart}
          onBack={() => {
            const url = new URL(window.location.href);
            url.searchParams.delete('productId');
            window.history.pushState({}, '', url.pathname + (url.search || ''));
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
        />
        <RecentProductBanner />
      </div>
    );
  }

  return (
    <div className="catalog">
      <header className="catalog__header">
        <div>
          <h1>Product Catalog</h1>
          <p className="catalog__subtitle">
            Browse {PRODUCTS.length} products · Cart items: <strong>{totalItems}</strong>
          </p>
        </div>
        {onNavigateToCart && (
          <button type="button" className="btn btn--secondary" onClick={onNavigateToCart}>
            View Cart ({totalItems})
          </button>
        )}
      </header>

      <RecentProductBanner />

      <div className="product-grid" data-testid="product-grid">
        {PRODUCTS.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            priceLabel={formatPrice(product.price, currency)}
            onAddToCart={handleAddToCart}
            onViewDetails={handleViewDetails}
          />
        ))}
      </div>
    </div>
  );
}

export default ProductList;
