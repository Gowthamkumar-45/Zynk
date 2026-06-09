import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <div className="footer__logo">
            <span className="nav__logo">🏏</span>
            <span>
              ZNYK<span className="text-accent">Cricket</span>
            </span>
          </div>
          <p>
            India's 3D cricket superstore. Premium bats, balls, protective gear
            and kits — engineered for champions, delivered to your doorstep.
          </p>
          <div className="footer__social">
            <a href="#!" aria-label="Instagram">📸</a>
            <a href="#!" aria-label="Twitter">🐦</a>
            <a href="#!" aria-label="YouTube">▶️</a>
            <a href="#!" aria-label="Facebook">👍</a>
          </div>
        </div>

        <div className="footer__col">
          <h4>Shop</h4>
          <Link to="/shop?category=bats">Cricket Bats</Link>
          <Link to="/shop?category=balls">Cricket Balls</Link>
          <Link to="/shop?category=protective-gear">Protective Gear</Link>
          <Link to="/shop?category=kit-bags">Kit Bags</Link>
        </div>

        <div className="footer__col">
          <h4>Company</h4>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/track-order">Track Order</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>

        <div className="footer__col">
          <h4>Support</h4>
          <Link to="/faq">FAQs</Link>
          <Link to="/shipping">Shipping & Delivery</Link>
          <Link to="/warranty">Bat Warranty</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </div>

        <div className="footer__col footer__newsletter">
          <h4>Stay in the game</h4>
          <p>Get launch drops & exclusive offers.</p>
          <form
            className="footer__form"
            onSubmit={(e) => {
              e.preventDefault();
              e.currentTarget.reset();
              alert("Thanks for subscribing to ZNYK Cricket!");
            }}
          >
            <input type="email" placeholder="Your email" required />
            <button className="btn btn-primary" type="submit">
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <span>© {new Date().getFullYear()} ZNYK Cricket. All rights reserved.</span>
          <span>Built with ⚡ React · Three.js · Django</span>
        </div>
      </div>
    </footer>
  );
}
