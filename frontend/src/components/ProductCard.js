import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import "./ProductCard.css";

const formatINR = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });

/* Interactive 3D-tilt product card. The card rotates in 3D toward the
   cursor for a tactile, depth-rich feel across the catalogue. */
export default function ProductCard({ product }) {
  const ref = useRef(null);
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const wished = has(product.id);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-py * 12).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * 14).toFixed(2)}deg`);
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const discount =
    product.discount_price && Number(product.discount_price) > 0
      ? Math.round(
          (1 - Number(product.discount_price) / Number(product.price)) * 100
        )
      : 0;

  return (
    <article
      className="pcard"
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
    >
      <button
        className={`pcard__wish ${wished ? "is-on" : ""}`}
        onClick={() => toggle(product)}
        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        title={wished ? "Remove from wishlist" : "Add to wishlist"}
      >
        {wished ? "♥" : "♡"}
      </button>

      <Link to={`/product/${product.slug}`} className="pcard__media">
        {discount > 0 && <span className="pcard__off">-{discount}%</span>}
        {!product.in_stock && <span className="pcard__oos">Sold out</span>}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              "data:image/svg+xml;utf8," +
              encodeURIComponent(
                `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><rect width='100%' height='100%' fill='%230c2519'/><text x='50%' y='50%' fill='%232ecc8f' font-size='110' text-anchor='middle' dominant-baseline='central'>🏏</text></svg>`
              );
          }}
        />
        <span className="pcard__shine" />
      </Link>

      <div className="pcard__body">
        <span className="pcard__brand">{product.brand || product.category_name}</span>
        <Link to={`/product/${product.slug}`} className="pcard__title">
          {product.name}
        </Link>

        <div className="pcard__meta">
          <span className="pcard__rating">★ {product.rating}</span>
          <span className="pcard__cat">{product.category_name}</span>
        </div>

        <div className="pcard__foot">
          <div className="pcard__price">
            <strong>{formatINR(product.final_price)}</strong>
            {discount > 0 && <s>{formatINR(product.price)}</s>}
          </div>
          <button
            className="pcard__add"
            disabled={!product.in_stock}
            onClick={() => addItem(product, 1)}
            aria-label={`Add ${product.name} to cart`}
          >
            +
          </button>
        </div>
      </div>
    </article>
  );
}
