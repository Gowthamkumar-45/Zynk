import React, { useState } from "react";
import "./PaymentModal.css";

const formatINR = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

/**
 * A mock Razorpay-style payment sheet. No real money moves — this simulates
 * the gateway UX and returns a fake payment id. Swap in the real Razorpay
 * SDK + keys later (the checkout already passes payment_id to the backend).
 */
export default function PaymentModal({ amount, name, email, onSuccess, onClose }) {
  const [method, setMethod] = useState("upi");
  const [stage, setStage] = useState("form"); // form | processing | done

  const pay = (e) => {
    e.preventDefault();
    setStage("processing");
    setTimeout(() => {
      setStage("done");
      setTimeout(() => {
        const id = "pay_" + Math.random().toString(36).slice(2, 12).toUpperCase();
        onSuccess(id);
      }, 900);
    }, 1600);
  };

  return (
    <div className="pay-overlay" onClick={stage === "form" ? onClose : undefined}>
      <div className="pay" onClick={(e) => e.stopPropagation()}>
        <div className="pay__head">
          <div className="pay__brand">
            <span className="pay__rz">R</span>
            <div>
              <strong>ZNYK Cricket</strong>
              <small>Secured by Razorpay (demo)</small>
            </div>
          </div>
          <span className="pay__amount">{formatINR(amount)}</span>
        </div>

        {stage === "form" && (
          <form className="pay__body" onSubmit={pay}>
            <p className="pay__contact">Paying as {name || "Guest"} · {email}</p>

            <div className="pay__methods">
              {[
                ["upi", "UPI", "🟣"],
                ["card", "Card", "💳"],
                ["netbanking", "Netbanking", "🏦"],
              ].map(([key, label, icon]) => (
                <button
                  type="button"
                  key={key}
                  className={`pay__method ${method === key ? "is-active" : ""}`}
                  onClick={() => setMethod(key)}
                >
                  <span>{icon}</span> {label}
                </button>
              ))}
            </div>

            {method === "upi" && (
              <label className="pay__field">
                <span>UPI ID</span>
                <input placeholder="yourname@upi" defaultValue="demo@oksbi" />
              </label>
            )}
            {method === "card" && (
              <>
                <label className="pay__field">
                  <span>Card number</span>
                  <input placeholder="4111 1111 1111 1111" defaultValue="4111 1111 1111 1111" />
                </label>
                <div className="pay__row">
                  <label className="pay__field"><span>Expiry</span><input placeholder="MM/YY" defaultValue="12/28" /></label>
                  <label className="pay__field"><span>CVV</span><input placeholder="123" defaultValue="123" /></label>
                </div>
              </>
            )}
            {method === "netbanking" && (
              <label className="pay__field">
                <span>Bank</span>
                <select defaultValue="HDFC">
                  <option>HDFC</option><option>ICICI</option><option>SBI</option><option>Axis</option>
                </select>
              </label>
            )}

            <button className="btn btn-primary btn-block pay__cta" type="submit">
              Pay {formatINR(amount)}
            </button>
            <button type="button" className="pay__cancel" onClick={onClose}>Cancel</button>
          </form>
        )}

        {stage === "processing" && (
          <div className="pay__status">
            <div className="pay__spinner" />
            <p>Processing payment…</p>
            <small>Do not refresh or close this window</small>
          </div>
        )}

        {stage === "done" && (
          <div className="pay__status">
            <div className="pay__tick">✓</div>
            <p>Payment successful!</p>
            <small>Placing your order…</small>
          </div>
        )}
      </div>
    </div>
  );
}
