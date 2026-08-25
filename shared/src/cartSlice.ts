import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { calculateCart, emptyCart, loadCart, removeCart, saveCart } from "./storage";
import type { CartState, Product } from "./types";

const persist = (state: CartState) => {
  if (state.items.length === 0) {
    removeCart();
    return;
  }

  saveCart(state);
};

const initialState: CartState = loadCart();

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product>) => {
      const existingItem = state.items.find((item) => item.id === action.payload.id);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }

      const calculated = calculateCart(state.items);
      state.totalItems = calculated.totalItems;
      state.totalPrice = calculated.totalPrice;
      persist(state);
    },
    increaseQuantity: (state, action: PayloadAction<number>) => {
      const item = state.items.find((cartItem) => cartItem.id === action.payload);
      if (!item) return;
      item.quantity += 1;

      const calculated = calculateCart(state.items);
      state.totalItems = calculated.totalItems;
      state.totalPrice = calculated.totalPrice;
      persist(state);
    },
    decreaseQuantity: (state, action: PayloadAction<number>) => {
      const item = state.items.find((cartItem) => cartItem.id === action.payload);
      if (!item) return;

      item.quantity -= 1;
      if (item.quantity <= 0) {
        state.items = state.items.filter((cartItem) => cartItem.id !== action.payload);
      }

      const calculated = calculateCart(state.items);
      state.totalItems = calculated.totalItems;
      state.totalPrice = calculated.totalPrice;
      persist(state);
    },
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((cartItem) => cartItem.id !== action.payload);

      const calculated = calculateCart(state.items);
      state.totalItems = calculated.totalItems;
      state.totalPrice = calculated.totalPrice;
      persist(state);
    },
    clearCart: () => {
      removeCart();
      return emptyCart;
    },
    hydrateCart: () => loadCart()
  }
});

export const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart,
  hydrateCart
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;
