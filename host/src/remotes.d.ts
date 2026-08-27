declare module 'catalog/Catalog' {
  import React from 'react';
  const Catalog: React.FC;
  export default Catalog;
}

declare module 'catalog/ProductDetails' {
  import React from 'react';
  import { Product } from '@mfe/shared';
  const ProductDetails: React.FC<{ product: Product; onClose: () => void }>;
  export default ProductDetails;
}

declare module 'cart/Cart' {
  import React from 'react';
  const Cart: React.FC<{ onNavigateToCatalog?: () => void }>;
  export default Cart;
}

declare module 'cart/CartBadge' {
  import React from 'react';
  const CartBadge: React.FC<{ onClick?: () => void }>;
  export default CartBadge;
}
