import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ShoppingBag } from 'lucide-react';
import { RootState, subscribeToCartItemAdded } from '@mfe/shared';

interface CartBadgeProps {
  onClick?: () => void;
}

export const CartBadge: React.FC<CartBadgeProps> = ({ onClick }) => {
  // 6️⃣ Shared Redux State: reads live total items
  const totalItems = useSelector((state: RootState) => state.cart.totalItems);
  const [bouncing, setBouncing] = useState(false);

  // 5️⃣ Custom Events: animate badge on item added event
  useEffect(() => {
    const unsub = subscribeToCartItemAdded(() => {
      setBouncing(true);
      const timer = setTimeout(() => setBouncing(false), 500);
      return () => clearTimeout(timer);
    });
    return () => unsub();
  }, []);

  return (
    <div
      className={`cart-badge-widget ${bouncing ? 'bounce' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`Shopping cart with ${totalItems} items`}
      data-testid="remote-cart-badge"
      style={{
        transform: bouncing ? 'scale(1.15)' : 'scale(1)',
        transition: 'transform 0.2s ease'
      }}
    >
      <ShoppingBag size={18} color="#ec4899" />
      <span>Cart</span>
      <span className="cart-badge-count" data-testid="cart-badge-count">
        {totalItems}
      </span>
    </div>
  );
};

export default CartBadge;
