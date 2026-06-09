import React from "react";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";
import "./Wishlist.css";

export default function Wishlist() {
  const { items, clear, count } = useWishlist();

  if (count === 0) {
    return (
      <div className="page-enter empty-state" style={{ minHeight: "60vh" }}>
        <span className="emoji">🤍</span>
        <h3>Your wishlist is empty</h3>
        <p>Tap the heart on any product to save it here.</p>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: 20 }}>
          Browse products →
        </Link>
      </div>
    );
  }

  return (
    <div className="page-enter container wishlist">
      <div className="wishlist__head">
        <div>
          <h1>My Wishlist</h1>
          <p>{count} saved {count === 1 ? "item" : "items"}.</p>
        </div>
        <button className="btn btn-ghost" onClick={clear}>Clear all</button>
      </div>

      <div className="product-grid">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
