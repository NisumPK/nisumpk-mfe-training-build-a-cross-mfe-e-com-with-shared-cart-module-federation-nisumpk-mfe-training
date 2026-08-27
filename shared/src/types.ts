export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  rating: {
    rate: number;
    count: number;
  };
  inStock: boolean;
  features?: string[];
}

export interface CartItem {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  discountCode: string | null;
  discountPercent: number;
  discountAmount: number;
  finalPrice: number;
}

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY';

export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  rateFromUSD: number;
}

export interface CustomCartEventDetail {
  product: Product | CartItem;
  quantity?: number;
  timestamp: number;
  source: 'Catalog-MFE' | 'Cart-MFE' | 'Host-Shell';
}

export interface EventLogItem {
  id: string;
  timestamp: string;
  name: string;
  payload: any;
  source: string;
}
