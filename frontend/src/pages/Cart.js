import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Cart.css";

const formatINR = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function Cart() {
  const { items, subtotal, count, setQty, removeItem, clearCart } = useCart();

  const shipping = subtotal > 1499 || subtotal === 0 ? 0 : 99;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="page-enter empty-state">
        <span className="emoji">🛒</span>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added any gear yet.</p>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: 20 }}>
          Start Shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="page-enter container cart">
      <h1 className="cart__title">
        Your Cart <span>({count} items)</span>
      </h1>

      <div className="cart__grid">
        <div className="cart__items">
          {items.map((item) => (
            <div className="cart__item glass" key={item.id}>
              <Link to={`/product/${item.slug}`} className="cart__thumb">
                <img
                  src={item.image}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.src =
                      "data:image/svg+xml;utf8," +
                      encodeURIComponent(
                        `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect width='100%' height='100%' fill='%230c2519'/><text x='50%' y='50%' fill='%232ecc8f' font-size='44' text-anchor='middle' dominant-baseline='central'>🏏</text></svg>`
                      );
                  }}
                />
              </Link>

              <div className="cart__info">
                <Link to={`/product/${item.slug}`} className="cart__name">
                  {item.name}
                </Link>
                <span className="cart__unit">{formatINR(item.price)} each</span>
              </div>

              <div className="cart__qty">
                <button onClick={() => setQty(item.id, item.qty - 1)}>−</button>
                <span>{item.qty}</span>
                <button onClick={() => setQty(item.id, item.qty + 1)}>+</button>
              </div>

              <strong className="cart__line">
                {formatINR(item.price * item.qty)}
              </strong>

              <button
                className="cart__remove"
                onClick={() => removeItem(item.id)}
                aria-label="Remove item"
              >
                ✕
              </button>
            </div>
          ))}

          <button className="cart__clear" onClick={clearCart}>
            Clear cart
          </button>
        </div>

        {/* Summary */}
        <aside className="cart__summary glass">
          <h3>Order Summary</h3>
          <div className="cart__row">
            <span>Subtotal</span>
            <span>{formatINR(subtotal)}</span>
          </div>
          <div className="cart__row">
            <span>Shipping</span>
            <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
          </div>
          {shipping > 0 && (
            <p className="cart__hint">
              Add {formatINR(1500 - subtotal)} more for free shipping 🚚
            </p>
          )}
          <div className="cart__row cart__row--total">
            <span>Total</span>
            <span>{formatINR(total)}</span>
          </div>
          <Link to="/checkout" className="btn btn-primary btn-block">
            Proceed to Checkout →
          </Link>
          <Link to="/shop" className="cart__continue">
            ← Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
