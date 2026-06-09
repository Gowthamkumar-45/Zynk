import React, { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMyOrders } from "../api/api";
import Loader from "../components/Loader";
import "./Account.css";

const formatINR = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function Account() {
  const { user, ready, isAuthenticated, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    getMyOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (ready && !isAuthenticated)
    return <Navigate to="/login" state={{ from: "/account" }} replace />;

  return (
    <div className="page-enter container account">
      <div className="account__head">
        <div className="account__avatar">{(user?.name || "U")[0].toUpperCase()}</div>
        <div>
          <h1>Hi, {user?.name} 👋</h1>
          <p>{user?.email}</p>
        </div>
        <button className="btn btn-ghost" onClick={logout}>Sign out</button>
      </div>

      <div className="account__panel glass">
        <div className="account__panel-head">
          <h3>Order history</h3>
          <Link to="/track-order" className="account__link">Track an order →</Link>
        </div>

        {loading ? (
          <Loader label="Loading your orders…" />
        ) : orders.length === 0 ? (
          <div className="account__empty">
            <span>📦</span>
            <p>You haven't placed any orders yet.</p>
            <Link to="/shop" className="btn btn-primary">Start shopping →</Link>
          </div>
        ) : (
          <div className="account__orders">
            {orders.map((o) => (
              <div className="account__order" key={o.id}>
                <div className="account__order-top">
                  <div>
                    <strong>Order #{o.id}</strong>
                    <span className="account__order-date">
                      {new Date(o.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <span className={`account__status account__status--${o.status}`}>
                    {o.status}
                  </span>
                </div>
                <div className="account__order-items">
                  {o.items?.map((it) => (
                    <span key={it.id} className="account__chip">
                      {it.product_name} × {it.quantity}
                    </span>
                  ))}
                </div>
                <div className="account__order-foot">
                  <span>{o.items?.length || 0} items</span>
                  <strong>{formatINR(o.total_amount)}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
