import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getReviews, postReview } from "../api/api";
import { useAuth } from "../context/AuthContext";
import "./Reviews.css";

function Stars({ value, onPick }) {
  return (
    <div className={`stars ${onPick ? "stars--pick" : ""}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={n <= value ? "is-on" : ""}
          onClick={onPick ? () => onPick(n) : undefined}
          role={onPick ? "button" : undefined}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default function Reviews({ productId, onRatingChange }) {
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    getReviews(productId)
      .then(setReviews)
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setLoading(true);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const avg =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await postReview({ product: productId, rating, comment });
      setComment("");
      setRating(5);
      load();
      if (onRatingChange) onRatingChange();
    } catch {
      setError("Could not post your review. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="reviews">
      <div className="reviews__head">
        <h2>Customer Reviews</h2>
        {avg && (
          <div className="reviews__avg">
            <strong>{avg}</strong>
            <Stars value={Math.round(avg)} />
            <span>({reviews.length})</span>
          </div>
        )}
      </div>

      <div className="reviews__grid">
        {/* Write a review */}
        <div className="reviews__form glass">
          <h3>Write a review</h3>
          {isAuthenticated ? (
            <form onSubmit={submit}>
              <label className="reviews__label">Your rating</label>
              <Stars value={rating} onPick={setRating} />
              <textarea
                placeholder="Share your experience with this product…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows="4"
                required
              />
              {error && <div className="reviews__error">{error}</div>}
              <button className="btn btn-primary" type="submit" disabled={busy}>
                {busy ? "Posting…" : "Submit review"}
              </button>
            </form>
          ) : (
            <p className="reviews__signin">
              <Link to="/login">Sign in</Link> to write a review.
            </p>
          )}
        </div>

        {/* List */}
        <div className="reviews__list">
          {loading ? (
            <p className="reviews__muted">Loading reviews…</p>
          ) : reviews.length === 0 ? (
            <p className="reviews__muted">No reviews yet — be the first!</p>
          ) : (
            reviews.map((r) => (
              <div className="review glass" key={r.id}>
                <div className="review__top">
                  <div className="review__avatar">{(r.name || "U")[0].toUpperCase()}</div>
                  <div>
                    <strong>{r.name}</strong>
                    <Stars value={r.rating} />
                  </div>
                  <span className="review__date">
                    {new Date(r.created_at).toLocaleDateString()}
                  </span>
                </div>
                {r.comment && <p>{r.comment}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
