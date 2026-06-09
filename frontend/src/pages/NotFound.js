import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page-enter empty-state" style={{ minHeight: "60vh" }}>
      <span className="emoji">🏏</span>
      <h3>404 — Bowled out!</h3>
      <p>The page you're looking for has been clean bowled.</p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 20 }}>
        Back to Home
      </Link>
    </div>
  );
}
