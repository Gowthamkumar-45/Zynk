import React from "react";
import { Link, useParams } from "react-router-dom";
import "./OrderSuccess.css";

export default function OrderSuccess() {
  const { id } = useParams();
  return (
    <div className="page-enter container success">
      <div className="success__card glass">
        <div className="success__check">✓</div>
        <h1>Order Confirmed!</h1>
        <p>
          Thank you for shopping with ZNYK Cricket. Your order{" "}
          <strong>#{id}</strong> has been placed successfully and is being
          prepared for dispatch.
        </p>
        <div className="success__meta">
          <div>
            <span>Order ID</span>
            <strong>#{id}</strong>
          </div>
          <div>
            <span>Status</span>
            <strong className="text-accent">Confirmed</strong>
          </div>
          <div>
            <span>Delivery</span>
            <strong>3–5 days</strong>
          </div>
        </div>
        <div className="success__actions">
          <Link to="/shop" className="btn btn-primary">
            Continue Shopping →
          </Link>
          <Link to="/" className="btn btn-ghost">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
