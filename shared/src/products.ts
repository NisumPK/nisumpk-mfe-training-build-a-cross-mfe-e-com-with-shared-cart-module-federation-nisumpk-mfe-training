import type { Product } from "./types";

export const products: Product[] = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 99,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    description: "Noise-isolating over-ear headphones with 30-hour battery life.",
    category: "Audio"
  },
  {
    id: 2,
    name: "Laptop Stand",
    price: 49,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80",
    description: "Adjustable aluminum stand for a cooler, more ergonomic setup.",
    category: "Workspace"
  },
  {
    id: 3,
    name: "Smart Watch",
    price: 149,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    description: "Fitness, notifications, and sleep tracking in a slim case.",
    category: "Wearables"
  },
  {
    id: 4,
    name: "Mechanical Keyboard",
    price: 119,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
    description: "Compact keyboard with tactile switches and hot-swappable keys.",
    category: "Workspace"
  },
  {
    id: 5,
    name: "USB-C Hub",
    price: 69,
    image: "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=80",
    description: "Seven-port USB-C hub with HDMI, Ethernet, SD, and power pass-through.",
    category: "Accessories"
  },
  {
    id: 6,
    name: "Portable Speaker",
    price: 79,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80",
    description: "Water-resistant Bluetooth speaker with room-filling sound.",
    category: "Audio"
  },
  {
    id: 7,
    name: "Webcam Pro",
    price: 89,
    image: "https://images.unsplash.com/photo-1587826080692-f439cd0b70da?auto=format&fit=crop&w=900&q=80",
    description: "1080p webcam with autofocus, privacy shutter, and stereo mics.",
    category: "Video"
  },
  {
    id: 8,
    name: "Desk Lamp",
    price: 59,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    description: "Dimmable LED lamp with warm and cool light settings.",
    category: "Workspace"
  }
];

export const getProductById = (id: number) => products.find((product) => product.id === id);
