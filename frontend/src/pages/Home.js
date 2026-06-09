import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HeroScene from "../components/three/HeroScene";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import Loader from "../components/Loader";
import { getFeaturedProducts, getCategories, getProducts, getBrands } from "../api/api";
import "./Home.css";

const TESTIMONIALS = [
  { name: "Rohit V.", role: "Club opener", text: "The bat ping is unreal. Best online cricket purchase I've made.", stars: 5 },
  { name: "Sana K.", role: "Academy coach", text: "Kitted out my whole batch here. Quality gear, fast delivery.", stars: 5 },
  { name: "Imran S.", role: "Weekend cricketer", text: "Loved seeing the gear in 3D before buying. Helmet fits perfectly.", stars: 4 },
];

const FEATURES = [
  { icon: "🚚", title: "Free Fast Shipping", text: "On all orders above ₹1,499 across India." },
  { icon: "🛡️", title: "2-Year Warranty", text: "Every kit backed by a genuine ZNYK warranty." },
  { icon: "↩️", title: "7-Day Returns", text: "Not happy? Send it back, no questions asked." },
  { icon: "🏏", title: "Pro-Grade Gear", text: "Used and trusted by club & state cricketers." },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [arrivals, setArrivals] = useState([]);
  const [deals, setDeals] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getFeaturedProducts(),
      getCategories(),
      getProducts({ ordering: "newest" }),
      getProducts({ on_sale: 1, ordering: "-price" }),
      getBrands(),
    ])
      .then(([f, c, a, d, b]) => {
        setFeatured(f);
        setCategories(c);
        setArrivals((a.results || a).slice(0, 4));
        setDeals((d.results || d).slice(0, 4));
        setBrands(b);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-enter">
      {/* ---------- HERO ---------- */}
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <span className="badge">🔥 New Season Collection 2026</span>
            <h1 className="hero__title">
              Gear Up in <span className="text-accent">3D.</span>
              <br />
              Play Like a <span className="text-accent">Pro.</span>
            </h1>
            <p className="hero__sub">
              India's first fully 3D cricket store. Explore premium bats, balls,
              gloves & full kits — visualised in stunning interactive 3D before
              you buy.
            </p>
            <div className="hero__cta">
              <Link to="/shop" className="btn btn-primary">
                Shop the Collection →
              </Link>
              <Link to="/about" className="btn btn-ghost">
                Why ZNYK
              </Link>
            </div>
            <div className="hero__stats">
              <div>
                <strong>50K+</strong>
                <span>Happy players</span>
              </div>
              <div>
                <strong>200+</strong>
                <span>Premium products</span>
              </div>
              <div>
                <strong>4.9★</strong>
                <span>Average rating</span>
              </div>
            </div>
          </div>

          <div className="hero__stage">
            <div className="hero__stage-glow" />
            <HeroScene />
            <span className="hero__hint">⟲ Drag to rotate</span>
          </div>
        </div>
        <div className="hero__marquee">
          <div className="hero__marquee-track">
            {Array(2)
              .fill(0)
              .map((_, b) => (
                <span key={b}>
                  PREMIUM BATS • LEATHER BALLS • PRO GLOVES • HELMETS • KIT BAGS •
                  SPIKES • APPAREL • &nbsp;
                </span>
              ))}
          </div>
        </div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section className="container features">
        {FEATURES.map((f, i) => (
          <Reveal className="feature glass" key={f.title} delay={i * 90}>
            <span className="feature__icon">{f.icon}</span>
            <div>
              <h4>{f.title}</h4>
              <p>{f.text}</p>
            </div>
          </Reveal>
        ))}
      </section>

      {/* ---------- CATEGORIES ---------- */}
      <section className="section container">
        <div className="section-head">
          <span className="eyebrow">Shop by category</span>
          <h2>Everything for the modern cricketer</h2>
          <p>From willow to wheels — handpicked gear for every part of your game.</p>
        </div>
        <div className="cat-grid">
          {categories.map((c, i) => (
            <Reveal
              as={Link}
              key={c.id}
              to={`/shop?category=${c.slug}`}
              className="cat-card glass"
              delay={(i % 4) * 70}
            >
              <span className="cat-card__icon">{c.icon || "🏏"}</span>
              <h4>{c.name}</h4>
              <span className="cat-card__count">{c.product_count} items</span>
              <span className="cat-card__arrow">→</span>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- FEATURED ---------- */}
      <section className="section container">
        <div className="section-head">
          <span className="eyebrow">Bestsellers</span>
          <h2>Featured cricket kits</h2>
          <p>The gear our community can't stop talking about.</p>
        </div>
        {loading ? (
          <Loader label="Loading featured gear…" />
        ) : (
          <div className="product-grid">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 70}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        )}
        <div className="center" style={{ marginTop: 44 }}>
          <Link to="/shop" className="btn btn-ghost">
            View all products →
          </Link>
        </div>
      </section>

      {/* ---------- NEW ARRIVALS ---------- */}
      {arrivals.length > 0 && (
        <section className="section container">
          <div className="section-head">
            <span className="eyebrow">Just landed</span>
            <h2>New Arrivals</h2>
            <p>Fresh gear added to the rack this week.</p>
          </div>
          <div className="product-grid">
            {arrivals.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 70}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ---------- DEALS / CLEARANCE ---------- */}
      {deals.length > 0 && (
        <section className="section container">
          <div className="deals-band">
            <div className="section-head" style={{ margin: "0 auto 36px" }}>
              <span className="eyebrow">🔥 Limited time</span>
              <h2>Top Deals & Clearance</h2>
              <p>Premium gear at season-best prices.</p>
            </div>
            <div className="product-grid">
              {deals.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 70}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- SHOP BY BRANDS ---------- */}
      {brands.length > 0 && (
        <section className="section container">
          <div className="section-head">
            <span className="eyebrow">Top names</span>
            <h2>Shop by Brand</h2>
            <p>Trusted brands the pros play with.</p>
          </div>
          <div className="brand-grid">
            {brands.map((b) => (
              <Link key={b.name} to={`/shop?brand=${encodeURIComponent(b.name)}`} className="brand-tile glass">
                <strong>{b.name}</strong>
                <span>{b.count} products</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------- TESTIMONIALS ---------- */}
      <section className="section container">
        <div className="section-head">
          <span className="eyebrow">Loved by cricketers</span>
          <h2>What players say</h2>
        </div>
        <div className="testi-grid">
          {TESTIMONIALS.map((t) => (
            <div className="testi glass" key={t.name}>
              <div className="testi__stars">{"★".repeat(t.stars)}{"☆".repeat(5 - t.stars)}</div>
              <p>"{t.text}"</p>
              <div className="testi__by">
                <div className="testi__avatar">{t.name[0]}</div>
                <div>
                  <strong>{t.name}</strong>
                  <span>{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- CTA BANNER ---------- */}
      <section className="container">
        <div className="cta-banner">
          <div className="cta-banner__glow" />
          <h2>Ready to dominate the pitch?</h2>
          <p>Join 50,000+ cricketers who gear up with ZNYK every season.</p>
          <Link to="/shop" className="btn btn-primary">
            Start Shopping →
          </Link>
        </div>
      </section>
    </div>
  );
}
