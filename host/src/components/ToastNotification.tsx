import React, { useState, useEffect } from 'react';
import { ShoppingBag, Trash2, RotateCcw } from 'lucide-react';
import {
  subscribeToCartItemAdded,
  subscribeToCartItemRemoved,
  subscribeToCartCleared,
  CustomCartEventDetail
} from '@mfe/shared';

interface Toast {
  id: string;
  type: 'added' | 'removed' | 'cleared';
  message: string;
  source: string;
}

export const ToastNotification: React.FC = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (type: Toast['type'], message: string, source: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev.slice(-3), { id, type, message, source }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  useEffect(() => {
    // 5️⃣ Custom Events: subscribe to window events dispatched by Catalog or Cart MFE
    const unsubAdded = subscribeToCartItemAdded((detail: CustomCartEventDetail) => {
      addToast('added', `"${detail.product.name}" added to cart`, detail.source);
    });

    const unsubRemoved = subscribeToCartItemRemoved((detail) => {
      addToast('removed', `Item #${detail.id} removed from cart`, detail.source);
    });

    const unsubCleared = subscribeToCartCleared((detail) => {
      addToast('cleared', 'Shopping cart cleared', detail.source);
    });

    return () => {
      unsubAdded();
      unsubRemoved();
      unsubCleared();
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" data-testid="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast-item">
          {toast.type === 'added' && <ShoppingBag size={18} color="#10b981" />}
          {toast.type === 'removed' && <Trash2 size={18} color="#f43f5e" />}
          {toast.type === 'cleared' && <RotateCcw size={18} color="#f59e0b" />}

          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{toast.message}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Via CustomEvent from <strong>{toast.source}</strong>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
export default ToastNotification;
