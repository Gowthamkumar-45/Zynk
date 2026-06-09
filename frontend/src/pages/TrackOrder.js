import React, { useState } from "react";
import { trackOrder } from "../api/api";
import "./TrackOrder.css";

const formatINR = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const STEPS = ["confirmed", "shipped", "delivered"];

export default function TrackOrder() {
  const [form, setForm] = useState({ id: "", email: "" });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setOrder(null);
    try {
      const data = await trackOrder(form.id.trim(), form.email.trim());
      setOrder(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not find that order.");
    } finally {
      setBusy(false);
    }
  };

  const stepIndex =
    order?.status === "cancelled" ? -1 : STEPS.indexOf(order?.status);

  return (
    <div className="page-enter container track">
      <div className="track__head">
        <span className="eyebrow">Order tracking</span>
        <h1>Track your order</h1>
        <p>Enter your order number and email to see its status.</p>
      </div>

      <form className="track__form glass" onSubmit={submit}>
        <div className="track__fields">
          <div className="field">
            <label>Order ID</label>
            <input name="id" value={form.id} onChange={change} placeholder="e.g. 2" required />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={change} required />
          </div>
        </div>
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Searching…" : "Track Order"}
        </button>
        {error && <div className="track__error">{error}</div>}
      </form>

      {order && (
        <div className="track__result glass">
          <div className="track__result-head">
            <div>
              <h3>Order #{order.id}</h3>
              <span>{order.full_name} · {new Date(order.created_at).toLocaleDateString()}</span>
            </div>
            <strong>{formatINR(order.total_amount)}</strong>
          </div>

          {order.status === "cancelled" ? (
            <div className="track__cancelled">This order was cancelled.</div>
          ) : (
            <div className="track__steps">
              {STEPS.map((s, i) => (
                <div
                  key={s}
                  className={`track__step ${i <= stepIndex ? "is-done" : ""} ${i === stepIndex ? "is-current" : ""}`}
                >
                  <div className="track__dot">{i <= stepIndex ? "✓" : i + 1}</div>
                  <span>{s}</span>
                </div>
              ))}
            </div>
          )}

          <div className="track__items">
            {order.items?.map((it) => (
              <div className="track__item" key={it.id}>
                <span>{it.product_name} × {it.quantity}</span>
                <span>{formatINR(it.subtotal)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
