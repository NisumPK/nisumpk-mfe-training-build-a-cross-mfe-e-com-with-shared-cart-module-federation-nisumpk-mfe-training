import React, { useEffect, useState } from 'react';
import { getProductIdFromQuery } from '@mfe-ecommerce/shared';
import { ProductList } from './components/ProductList';
import './styles.css';

/**
 * Catalog MFE root exposed via Module Federation.
 * Expects a Redux Provider higher in the tree (Host or standalone bootstrap).
 */
export default function CatalogApp() {
  const [productId, setProductId] = useState<number | null>(() => getProductIdFromQuery());

  useEffect(() => {
    const sync = () => setProductId(getProductIdFromQuery());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  return <ProductList productId={productId} />;
}
