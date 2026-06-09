import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { createOrder } from "../api/api";
import PaymentModal from "../components/PaymentModal";
import "./Checkout.css";

const formatINR = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const initialForm = {
  full_name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postal_code: "",
};

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showPay, setShowPay] = useState(false);

  const shipping = subtotal > 1499 ? 0 : 99;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="page-enter empty-state">
        <span className="emoji">🛒</span>
        <h3>Nothing to check out</h3>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: 18 }}>
          Browse products
        </Link>
      </div>
    );
  }

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Step 1: validate the form, then open the (mock) Razorpay payment sheet.
  const submit = (e) => {
    e.preventDefault();
    setError("");
    setShowPay(true);
  };

  // Step 2: payment succeeded -> create the order with the payment id.
  const onPaid = async (paymentId) => {
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        payment_id: paymentId,
        items: items.map((i) => ({ product: i.id, quantity: i.qty })),
      };
      const order = await createOrder(payload);
      clearCart();
      navigate(`/order-success/${order.id}`);
    } catch (err) {
      setShowPay(false);
      setSubmitting(false);
      setError(
        err?.response?.data
          ? "Please check your details and try again."
          : "Something went wrong. Is the backend running?"
      );
    }
  };

  return (
    <div className="page-enter container checkout">
      <h1 className="checkout__title">Checkout</h1>

      <form className="checkout__grid" onSubmit={submit}>
        <div className="checkout__form glass">
          <h3>Shipping details</h3>

          <div className="field">
            <label>Full name</label>
            <input name="full_name" value={form.full_name} onChange={change} required />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={change} required />
            </div>
            <div className="field">
              <label>Phone</label>
              <input name="phone" value={form.phone} onChange={change} required />
            </div>
          </div>

          <div className="field">
            <label>Address</label>
            <textarea name="address" rows="3" value={form.address} onChange={change} required />
          </div>

          <div className="field-row">
            <div className="field">
              <label>City</label>
              <input name="city" value={form.city} onChange={change} required />
            </div>
            <div className="field">
              <label>Postal code</label>
              <input name="postal_code" value={form.postal_code} onChange={change} required />
            </div>
          </div>

          <div className="checkout__pay">
            <span className="badge">💳 Razorpay · UPI / Card / Netbanking</span>
            <p>Demo mode — a mock payment sheet runs; no real money is charged.</p>
          </div>

          {error && <div className="checkout__error">{error}</div>}
        </div>

        {/* Summary */}
        <aside className="checkout__summary glass">
          <h3>Your order</h3>
          <ul className="checkout__items">
            {items.map((i) => (
              <li key={i.id}>
                <span className="checkout__item-name">
                  {i.name} <small>× {i.qty}</small>
                </span>
                <span>{formatINR(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="checkout__row">
            <span>Subtotal</span>
            <span>{formatINR(subtotal)}</span>
          </div>
          <div className="checkout__row">
            <span>Shipping</span>
            <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
          </div>
          <div className="checkout__row checkout__row--total">
            <span>Total</span>
            <span>{formatINR(total)}</span>
          </div>
          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
            {submitting ? "Placing order…" : `Pay ${formatINR(total)} →`}
          </button>
          <p className="checkout__secure">🔒 Secured by Razorpay (demo mode)</p>
        </aside>
      </form>

      {showPay && (
        <PaymentModal
          amount={total}
          name={form.full_name}
          email={form.email}
          onSuccess={onPaid}
          onClose={() => setShowPay(false)}
        />
      )}
    </div>
  );
}
