import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Product3DViewer from "../components/three/Product3DViewer";
import Reviews from "../components/Reviews";
import Loader from "../components/Loader";
import { getProduct } from "../api/api";
import { useCart } from "../context/CartContext";
import "./ProductDetail.css";

const formatINR = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("3d"); // '3d' | 'photo'
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    getProduct(slug)
      .then((p) => setProduct(p))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader label="Loading product…" />;

  if (!product)
    return (
      <div className="empty-state">
        <span className="emoji">🤷</span>
        <h3>Product not found</h3>
        <Link to="/shop" className="btn btn-ghost" style={{ marginTop: 16 }}>
          Back to shop
        </Link>
      </div>
    );

  const discount =
    product.discount_price && Number(product.discount_price) > 0
      ? Math.round((1 - Number(product.discount_price) / Number(product.price)) * 100)
      : 0;

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const buyNow = () => {
    addItem(product, qty);
    navigate("/cart");
  };

  return (
    <div className="page-enter container pdp">
      <nav className="pdp__crumbs">
        <Link to="/">Home</Link> <span>/</span>{" "}
        <Link to="/shop">Shop</Link> <span>/</span>{" "}
        <Link to={`/shop?category=${product.category_slug}`}>
          {product.category_name}
        </Link>{" "}
        <span>/</span> <strong>{product.name}</strong>
      </nav>

      <div className="pdp__grid">
        {/* Media: 3D viewer + photo toggle */}
        <div className="pdp__media">
          <div className="pdp__stage glass">
            {view === "3d" ? (
              <Product3DViewer categorySlug={product.category_slug} />
            ) : (
              <img src={product.image} alt={product.name} className="pdp__photo" />
            )}
            {discount > 0 && <span className="pdp__badge">-{discount}% OFF</span>}
          </div>
          <div className="pdp__toggle">
            <button
              className={view === "3d" ? "is-active" : ""}
              onClick={() => setView("3d")}
            >
              🧊 3D View
            </button>
            <button
              className={view === "photo" ? "is-active" : ""}
              onClick={() => setView("photo")}
            >
              🖼️ Photo
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="pdp__info">
          <span className="pdp__brand">{product.brand}</span>
          <h1>{product.name}</h1>

          <div className="pdp__sub">
            <span className="pdp__rating">★ {product.rating}</span>
            <span className="pdp__cat">{product.category_name}</span>
            <span className={`pdp__stock ${product.in_stock ? "" : "is-out"}`}>
              {product.in_stock ? `In stock (${product.stock})` : "Out of stock"}
            </span>
          </div>

          <div className="pdp__price">
            <strong>{formatINR(product.final_price)}</strong>
            {discount > 0 && <s>{formatINR(product.price)}</s>}
            {discount > 0 && <span className="badge">Save {discount}%</span>}
          </div>

          <p className="pdp__desc">{product.description || product.short_description}</p>

          <ul className="pdp__perks">
            <li>🚚 Free shipping over ₹1,499</li>
            <li>🛡️ 2-year ZNYK warranty</li>
            <li>↩️ 7-day easy returns</li>
          </ul>

          <div className="pdp__buy">
            <div className="pdp__qty">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(99, q + 1))}>+</button>
            </div>
            <button
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={!product.in_stock}
            >
              {added ? "✓ Added!" : "Add to Cart"}
            </button>
            <button
              className="btn btn-ghost"
              onClick={buyNow}
              disabled={!product.in_stock}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      <Reviews
        productId={product.id}
        onRatingChange={() => getProduct(slug).then(setProduct).catch(() => {})}
      />
    </div>
  );
}
