import { useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  addToCart,
  dispatchCartItemAdded,
  getProductById,
  loadRecentProduct,
  products,
  saveRecentProduct,
  selectTotalItems,
  useAppDispatch,
  useAppSelector,
  type Product
} from "@mfe/shared";
import "./styles.css";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);

export default function CatalogApp() {
  const dispatch = useAppDispatch();
  const totalItems = useAppSelector(selectTotalItems);
  const location = useLocation();
  const navigate = useNavigate();
  const selectedProductId = new URLSearchParams(location.search).get("productId");
  const selectedProduct = selectedProductId ? getProductById(Number(selectedProductId)) : null;
  const recentProduct = useMemo(() => loadRecentProduct(), [selectedProductId, totalItems]);

  const handleAddToCart = (product: Product) => {
    dispatch(addToCart(product));
    dispatchCartItemAdded(product);
    saveRecentProduct(product);
  };

  const handleViewDetails = (product: Product) => {
    saveRecentProduct(product);
    navigate(`/catalog?productId=${product.id}`);
  };

  return (
    <section className="catalog-mfe">
      <div className="catalog-header">
        <div>
          <p className="eyebrow">Catalog MFE</p>
          <h1>Products</h1>
        </div>
        <div className="cart-summary">Shared cart items: {totalItems}</div>
      </div>

      {selectedProduct ? (
        <article className="detail-panel">
          <img src={selectedProduct.image} alt={selectedProduct.name} />
          <div>
            <div className="detail-meta">{selectedProduct.category}</div>
            <h2>{selectedProduct.name}</h2>
            <p>{selectedProduct.description}</p>
            <strong>{formatCurrency(selectedProduct.price)}</strong>
            <div className="detail-actions">
              <button onClick={() => handleAddToCart(selectedProduct)}>Add to Cart</button>
              <Link to="/catalog">Close</Link>
            </div>
          </div>
        </article>
      ) : null}

      {recentProduct ? (
        <div className="session-note">
          Recently viewed this tab: <strong>{recentProduct.name}</strong>
        </div>
      ) : null}

      <div className="product-grid">
        {products.map((product) => (
          <article className="product-card" key={product.id}>
            <img src={product.image} alt={product.name} />
            <div className="product-body">
              <span>{product.category}</span>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <div className="product-footer">
                <strong>{formatCurrency(product.price)}</strong>
                <button onClick={() => handleAddToCart(product)}>Add</button>
              </div>
              <button className="link-button" onClick={() => handleViewDetails(product)}>
                View details
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
