import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import "./Navbar.css";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { count } = useCart();
  const { count: wishCount } = useWishlist();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [term, setTerm] = useState("");
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const doLogout = () => {
    logout();
    setMenu(false);
    navigate("/");
  };

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/shop?search=${encodeURIComponent(term.trim())}`);
    setOpen(false);
  };

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <div className="container nav__inner">
        <Link to="/" className="nav__brand" onClick={() => setOpen(false)}>
          <span className="nav__logo">🏏</span>
          <span className="nav__name">
            ZNYK<span className="text-accent">Cricket</span>
          </span>
        </Link>

        <nav className={`nav__links ${open ? "is-open" : ""}`}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `nav__link ${isActive ? "is-active" : ""}`
              }
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}

          <form className="nav__search nav__search--mobile" onSubmit={submitSearch}>
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search gear…"
              aria-label="Search products"
            />
            <button type="submit" aria-label="Search">🔍</button>
          </form>
        </nav>

        <div className="nav__actions">
          <form className="nav__search" onSubmit={submitSearch}>
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search gear…"
              aria-label="Search products"
            />
            <button type="submit" aria-label="Search">🔍</button>
          </form>

          <Link to="/wishlist" className="nav__cart" aria-label="Wishlist">
            ♥
            {wishCount > 0 && <span className="nav__cart-count">{wishCount}</span>}
          </Link>

          <Link to="/cart" className="nav__cart" aria-label="Cart">
            🛒
            {count > 0 && <span className="nav__cart-count">{count}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="nav__account" ref={menuRef}>
              <button
                className="nav__avatar"
                onClick={() => setMenu((m) => !m)}
                aria-label="Account menu"
              >
                {(user?.name || "U")[0].toUpperCase()}
              </button>
              {menu && (
                <div className="nav__menu">
                  <div className="nav__menu-head">
                    <strong>{user?.name}</strong>
                    <span>{user?.email}</span>
                  </div>
                  {isAdmin && (
                    <Link to="/admin" className="nav__menu-item" onClick={() => setMenu(false)}>
                      📊 Admin Dashboard
                    </Link>
                  )}
                  <Link to="/account" className="nav__menu-item" onClick={() => setMenu(false)}>
                    👤 My Account
                  </Link>
                  <Link to="/wishlist" className="nav__menu-item" onClick={() => setMenu(false)}>
                    ♥ Wishlist
                  </Link>
                  <Link to="/track-order" className="nav__menu-item" onClick={() => setMenu(false)}>
                    📦 Track Order
                  </Link>
                  <button className="nav__menu-item" onClick={doLogout}>
                    ⎋ Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nav__login">
              Sign in
            </Link>
          )}

          <button
            className={`nav__burger ${open ? "is-open" : ""}`}
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
