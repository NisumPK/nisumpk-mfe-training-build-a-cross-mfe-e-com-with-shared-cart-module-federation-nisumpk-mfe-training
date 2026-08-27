import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, CartState, Product } from './types';

const calculateTotals = (items: CartItem[], discountPercent: number = 0) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const rawPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalPrice = Math.round(rawPrice * 100) / 100;
  const discountAmount = Math.round((totalPrice * (discountPercent / 100)) * 100) / 100;
  const finalPrice = Math.max(0, Math.round((totalPrice - discountAmount) * 100) / 100);

  return { totalItems, totalPrice, discountAmount, finalPrice };
};

const initialState: CartState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  discountCode: null,
  discountPercent: 0,
  discountAmount: 0,
  finalPrice: 0
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product | CartItem>) => {
      const product = action.payload;
      const existing = state.items.find(item => item.id === product.id);

      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({
          id: product.id,
          name: product.name,
          price: product.price,
          description: product.description,
          image: product.image,
          quantity: 1
        });
      }

      const totals = calculateTotals(state.items, state.discountPercent);
      state.totalItems = totals.totalItems;
      state.totalPrice = totals.totalPrice;
      state.discountAmount = totals.discountAmount;
      state.finalPrice = totals.finalPrice;
    },

    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      const totals = calculateTotals(state.items, state.discountPercent);
      state.totalItems = totals.totalItems;
      state.totalPrice = totals.totalPrice;
      state.discountAmount = totals.discountAmount;
      state.finalPrice = totals.finalPrice;
    },

    updateQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      const { id, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter(item => item.id !== id);
      } else {
        const item = state.items.find(i => i.id === id);
        if (item) {
          item.quantity = quantity;
        }
      }

      const totals = calculateTotals(state.items, state.discountPercent);
      state.totalItems = totals.totalItems;
      state.totalPrice = totals.totalPrice;
      state.discountAmount = totals.discountAmount;
      state.finalPrice = totals.finalPrice;
    },

    clearCart: (state) => {
      state.items = [];
      state.totalItems = 0;
      state.totalPrice = 0;
      state.discountAmount = 0;
      state.finalPrice = 0;
    },

    applyCoupon: (state, action: PayloadAction<string>) => {
      const code = action.payload.trim().toUpperCase();
      let percent = 0;
      if (code === 'SAVE10') {
        percent = 10;
      } else if (code === 'VIP20') {
        percent = 20;
      } else if (code === 'HALF50') {
        percent = 50;
      }

      state.discountCode = code;
      state.discountPercent = percent;
      const totals = calculateTotals(state.items, percent);
      state.discountAmount = totals.discountAmount;
      state.finalPrice = totals.finalPrice;
    },

    removeCoupon: (state) => {
      state.discountCode = null;
      state.discountPercent = 0;
      const totals = calculateTotals(state.items, 0);
      state.discountAmount = totals.discountAmount;
      state.finalPrice = totals.finalPrice;
    },

    syncFromStorage: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload || [];
      const totals = calculateTotals(state.items, state.discountPercent);
      state.totalItems = totals.totalItems;
      state.totalPrice = totals.totalPrice;
      state.discountAmount = totals.discountAmount;
      state.finalPrice = totals.finalPrice;
    }
  }
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  applyCoupon,
  removeCoupon,
  syncFromStorage
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;
export default cartSlice.reducer;
