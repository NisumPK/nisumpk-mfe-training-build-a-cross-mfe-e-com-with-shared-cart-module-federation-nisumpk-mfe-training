import { lazy, useEffect } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import {
  ensureCartSessionCookie,
  ensureCurrencyCookie,
  selectTotalItems,
  useAppSelector
} from "@mfe/shared";
import { RemoteSlot } from "./RemoteBoundary";

const CatalogApp = lazy(() => import("catalog/CatalogApp"));
const CartApp = lazy(() => import("cart/CartApp"));

const Storefront = () => (
  <div className="storefront-grid">
    <RemoteSlot name="Catalog MFE">
      <CatalogApp />
    </RemoteSlot>
    <RemoteSlot name="Cart MFE">
      <CartApp />
    </RemoteSlot>
  </div>
);

export default function App() {
  const totalItems = useAppSelector(selectTotalItems);

  useEffect(() => {
    ensureCurrencyCookie("USD");
    ensureCartSessionCookie();
  }, []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          Federated Shop
        </Link>
        <nav>
          <NavLink to="/catalog">Catalog</NavLink>
          <NavLink to="/cart?coupon=SAVE10">Cart</NavLink>
        </nav>
        <Link to="/cart" className="cart-pill" aria-label="Open cart">
          Cart ({totalItems})
        </Link>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Storefront />} />
          <Route path="/catalog/*" element={<Storefront />} />
          <Route
            path="/cart/*"
            element={
              <RemoteSlot name="Cart MFE">
                <CartApp />
              </RemoteSlot>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
