import type { Product } from '../types';

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Wireless Headphones',
    price: 99,
    description:
      'Noise-cancelling over-ear headphones with 30-hour battery life and Bluetooth 5.2.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop',
    category: 'Audio',
  },
  {
    id: 2,
    name: 'Laptop Stand',
    price: 49,
    description:
      'Ergonomic aluminum stand that elevates your laptop for better posture and cooling.',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop',
    category: 'Accessories',
  },
  {
    id: 3,
    name: 'Mechanical Keyboard',
    price: 129,
    description:
      'RGB backlit mechanical keyboard with hot-swappable switches and USB-C connectivity.',
    image: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400&h=300&fit=crop',
    category: 'Peripherals',
  },
  {
    id: 4,
    name: 'USB-C Hub',
    price: 59,
    description:
      '7-in-1 hub with HDMI, USB 3.0, SD card reader, and 100W power delivery passthrough.',
    image: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400&h=300&fit=crop',
    category: 'Accessories',
  },
  {
    id: 5,
    name: 'Wireless Mouse',
    price: 39,
    description:
      'Ergonomic wireless mouse with silent clicks, adjustable DPI, and multi-device pairing.',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop',
    category: 'Peripherals',
  },
  {
    id: 6,
    name: 'Monitor Light Bar',
    price: 79,
    description:
      'Screenbar desk lamp that clips onto your monitor and reduces eye strain with adjustable brightness.',
    image: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400&h=300&fit=crop',
    category: 'Lighting',
  },
  {
    id: 7,
    name: 'Portable SSD 1TB',
    price: 119,
    description:
      'Ultra-fast USB 3.2 portable SSD with up to 1050 MB/s read speeds in a pocket-sized enclosure.',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=300&fit=crop',
    category: 'Storage',
  },
  {
    id: 8,
    name: 'Webcam HD 1080p',
    price: 69,
    description:
      'Full HD webcam with autofocus, built-in dual mics, and privacy shutter for video calls.',
    image: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400&h=300&fit=crop',
    category: 'Peripherals',
  },
];

export function getProductById(id: number): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
