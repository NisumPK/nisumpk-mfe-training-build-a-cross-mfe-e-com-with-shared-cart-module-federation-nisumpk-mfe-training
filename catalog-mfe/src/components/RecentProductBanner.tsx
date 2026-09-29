import React, { useEffect, useState } from 'react';
import { loadRecentProduct, formatPrice, getCurrency, type Product } from '@mfe-ecommerce/shared';

/** Demonstrates sessionStorage: recently viewed product for this browser tab. */
export function RecentProductBanner() {
  const [recent, setRecent] = useState<Product | null>(null);

  useEffect(() => {
    setRecent(loadRecentProduct());
    const onFocus = () => setRecent(loadRecentProduct());
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRecent(loadRecentProduct());
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  if (!recent) return null;

  return (
    <aside className="recent-banner" data-testid="recent-product-banner">
      <strong>Recently viewed</strong> (sessionStorage): {recent.name} —{' '}
      {formatPrice(recent.price, getCurrency())}
    </aside>
  );
}
