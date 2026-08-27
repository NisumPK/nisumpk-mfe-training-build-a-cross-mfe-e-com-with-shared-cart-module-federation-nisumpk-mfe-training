import { Product } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'AcousticPro Wireless Noise-Cancelling Headphones',
    price: 199.99,
    description: 'Engineered with 40mm titanium drivers and active adaptive noise cancellation for true studio-grade audio immersion with 40-hour battery life.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    category: 'Audio',
    rating: { rate: 4.8, count: 320 },
    inStock: true,
    features: ['Active Noise Cancellation', '40h Battery Life', 'Bluetooth 5.3', 'Multipoint Connection']
  },
  {
    id: 2,
    name: 'ErgoLift Aluminum Laptop Stand',
    price: 49.99,
    description: 'Precision CNC-machined aircraft-grade aluminum stand providing 360-degree ventilation and ergonomic height adjustments up to 6 inches.',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80',
    category: 'Accessories',
    rating: { rate: 4.6, count: 185 },
    inStock: true,
    features: ['Foldable Design', 'Silicone Anti-Slip Pads', 'Heat Dissipation', 'Supports up to 17" Laptops']
  },
  {
    id: 3,
    name: 'Chronos Smartwatch Ultra',
    price: 299.99,
    description: 'Sapphire crystal display, titanium bezel, dual-frequency GPS, ECG heart monitor, and water resistance to 100 meters.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    category: 'Wearables',
    rating: { rate: 4.9, count: 410 },
    inStock: true,
    features: ['Always-On AMOLED', 'ECG & SpO2', '100m Water Resistant', '7-Day Battery']
  },
  {
    id: 4,
    name: 'Apex Mechanical Gaming Keyboard RGB',
    price: 129.99,
    description: 'Hot-swappable linear optical switches, aircraft-grade aluminum top plate, per-key RGB backlighting, and magnetic wrist rest.',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    category: 'Electronics',
    rating: { rate: 4.7, count: 240 },
    inStock: true,
    features: ['Hot-Swappable Switches', 'Per-Key RGB', 'Detachable USB-C', 'Dedicated Media Wheel']
  },
  {
    id: 5,
    name: 'GlideMaster Wireless Ergonomic Mouse',
    price: 79.99,
    description: 'Designed by biomechanical ergonomic specialists with 4000 DPI Darkfield tracking on any surface including glass.',
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80',
    category: 'Electronics',
    rating: { rate: 4.5, count: 160 },
    inStock: true,
    features: ['MagSpeed Wheel', 'Multi-Device Flow', 'USB-C Fast Recharge', 'Customizable Gesture Buttons']
  },
  {
    id: 6,
    name: 'Clarity 4K Ultra-HD Webcam with Ring Light',
    price: 89.99,
    description: 'Equipped with a Sony STARVIS CMOS sensor, AI auto-framing, dual noise-reducing stereo mics, and built-in adjustable ring light.',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
    category: 'Electronics',
    rating: { rate: 4.4, count: 95 },
    inStock: true,
    features: ['4K@30fps / 1080p@60fps', 'Built-in Ring Light', 'Dual Stereo Mics', 'Privacy Shutter']
  },
  {
    id: 7,
    name: 'Horizon Minimalist Leather Desk Pad',
    price: 34.99,
    description: 'Crafted from premium water-resistant vegan leather. Smooth microfiber glide surface with non-slip natural rubber backing.',
    image: 'https://images.unsplash.com/photo-1585792180666-f75a7c518801?auto=format&fit=crop&w=600&q=80',
    category: 'Accessories',
    rating: { rate: 4.7, count: 215 },
    inStock: true,
    features: ['900x400mm Large Area', 'Spill-Resistant', 'Stitched Anti-Fray Edges', 'Reversible Dual-Tone']
  },
  {
    id: 8,
    name: 'Veloce 65W GaN Compact Fast Charger',
    price: 39.99,
    description: 'Next-generation Gallium Nitride (GaN III) technology delivering ultra-fast charging across 2x USB-C and 1x USB-A ports in a pocketable design.',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80',
    category: 'Accessories',
    rating: { rate: 4.9, count: 350 },
    inStock: true,
    features: ['65W Power Delivery 3.0', 'GaN III Architecture', 'Foldable Plug', 'Multi-Protection System']
  },
  {
    id: 9,
    name: 'Pulse Bass Portable Bluetooth Speaker',
    price: 89.99,
    description: 'Dual passive radiators pumping 30W stereo audio with 360-degree sound projection, IPX7 waterproof rating, and 24-hour battery.',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80',
    category: 'Audio',
    rating: { rate: 4.6, count: 180 },
    inStock: true,
    features: ['IPX7 Submersible', '30W Stereo Drivers', 'TWS Pairing Support', 'Party RGB Illumination']
  },
  {
    id: 10,
    name: 'Titanium Loop Magnetic Sport Band',
    price: 29.99,
    description: 'Breathable titanium mesh woven on specialized Italian machines with an infinitely adjustable magnetic closure for all-day comfort.',
    image: 'https://images.unsplash.com/photo-1510017803434-a899398421b3?auto=format&fit=crop&w=600&q=80',
    category: 'Wearables',
    rating: { rate: 4.8, count: 280 },
    inStock: true,
    features: ['Aerospace Titanium Mesh', 'Neodymium Magnets', 'Sweat & Water Resistant', 'Universal Quick Release']
  }
];
