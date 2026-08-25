export type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  category: string;
};

export type CartItem = Product & {
  quantity: number;
};

export type CartState = {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
};

export type Currency = "USD" | "EUR" | "GBP";
