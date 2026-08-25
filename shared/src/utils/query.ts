/**
 * Query-parameter helpers for shareable / bookmarkable navigation state.
 */
export function getQueryParam(name: string, search?: string): string | null {
  const params = new URLSearchParams(search ?? window.location.search);
  return params.get(name);
}

export function getProductIdFromQuery(search?: string): number | null {
  const raw = getQueryParam('productId', search);
  if (!raw) return null;
  const id = Number(raw);
  return Number.isFinite(id) ? id : null;
}

export function getCouponFromQuery(search?: string): string | null {
  return getQueryParam('coupon', search);
}

export function buildCatalogProductUrl(productId: number): string {
  return `/catalog?productId=${productId}`;
}

export function buildCartCouponUrl(coupon: string): string {
  return `/cart?coupon=${encodeURIComponent(coupon)}`;
}

/** Apply a simple coupon discount percentage. */
export function getCouponDiscount(coupon: string | null): number {
  if (!coupon) return 0;
  const normalized = coupon.toUpperCase();
  if (normalized === 'SAVE10') return 0.1;
  if (normalized === 'SAVE20') return 0.2;
  return 0;
}
