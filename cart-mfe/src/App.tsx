import React from 'react';
import { CartView } from './components/CartView';
import './styles.css';

/**
 * Cart MFE root exposed via Module Federation.
 * Expects a Redux Provider higher in the tree (Host or standalone bootstrap).
 */
export default function CartApp() {
  return <CartView />;
}
