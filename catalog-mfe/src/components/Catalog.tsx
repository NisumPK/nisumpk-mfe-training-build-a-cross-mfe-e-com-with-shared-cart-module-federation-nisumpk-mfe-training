import React, { useState, useEffect, useMemo } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import {
  Product,
  INITIAL_PRODUCTS,
  getQueryParam,
  getStoredCurrency,
  subscribeToCurrencyChanged,
  Currency
} from '@mfe/shared';
import { ProductCard } from './ProductCard';
import { ProductDetails } from './ProductDetails';

export const Catalog: React.FC = () => {
  const [products] = useState<Product[]>(INITIAL_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currency, setCurrency] = useState<Currency>(getStoredCurrency());

  // 3️⃣ Cookies: currency updates
  useEffect(() => {
    const unsub = subscribeToCurrencyChanged(setCurrency);
    return () => unsub();
  }, []);

  // 4️⃣ Query Parameters: Deep linking support on load (e.g. ?productId=3)
  useEffect(() => {
    const queryProductId = getQueryParam('productId');
    if (queryProductId) {
      const match = products.find((p) => p.id.toString() === queryProductId);
      if (match) {
        setSelectedProduct(match);
      }
    }
  }, [products]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.category));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredAndSortedProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
        const matchesSearch =
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating.rate - a.rating.rate;
        return a.id - b.id;
      });
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="catalog-container" data-testid="catalog-mfe-root">
      <div className="catalog-header">
        <div className="catalog-title-row">
          <div>
            <h1 className="catalog-title">Curated Tech Essentials</h1>
            <p className="catalog-subtitle">
              Micro Frontend Catalog — Powering high-performance gear with federated state.
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="catalog-controls">
          <div className="filter-categories" role="tablist" aria-label="Product categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
                data-testid={`category-filter-${cat}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="catalog-search-sort">
            <div className="search-input-wrapper">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
                aria-label="Search catalog"
                data-testid="catalog-search-input"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="sort-select"
              aria-label="Sort products"
              data-testid="catalog-sort-select"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="products-grid" data-testid="products-grid">
        {filteredAndSortedProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onSelectProduct={setSelectedProduct}
          />
        ))}
      </div>

      {filteredAndSortedProducts.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          No products matched your criteria.
        </div>
      )}

      {/* Product Details Modal (sessionStorage & query params) */}
      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
};

export default Catalog;
