import React from "react";
import { Link } from "react-router-dom";
import "./About.css";

const STATS = [
  { value: "2015", label: "Founded" },
  { value: "50K+", label: "Cricketers served" },
  { value: "200+", label: "Products" },
  { value: "4.9★", label: "Avg. rating" },
];

const VALUES = [
  { icon: "🎯", title: "Performance First", text: "Every product is tested by real cricketers before it earns a place on our shelves." },
  { icon: "🌱", title: "Built to Last", text: "Premium willow, genuine leather and durable stitching — gear that survives the long season." },
  { icon: "💚", title: "Players' Community", text: "We reinvest in grassroots cricket, coaching camps and academy sponsorships across India." },
  { icon: "🚀", title: "3D Innovation", text: "The first cricket store to let you inspect gear in full interactive 3D before you buy." },
];

export default function About() {
  return (
    <div className="page-enter">
      <section className="about-hero container">
        <span className="badge">Our Story</span>
        <h1>
          We live and breathe <span className="text-accent">cricket.</span>
        </h1>
        <p>
          ZNYK Cricket was born in a backyard net session with one mission: give
          every cricketer — from gully to ground — access to pro-grade gear they
          can trust. Today we're India's first fully 3D cricket store, blending
          craftsmanship with cutting-edge technology.
        </p>
      </section>

      <section className="container about-stats">
        {STATS.map((s) => (
          <div className="about-stat glass" key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </section>

      <section className="section container">
        <div className="section-head">
          <span className="eyebrow">What drives us</span>
          <h2>Our values on and off the pitch</h2>
        </div>
        <div className="about-values">
          {VALUES.map((v) => (
            <div className="about-value glass" key={v.title}>
              <span className="about-value__icon">{v.icon}</span>
              <h4>{v.title}</h4>
              <p>{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container">
        <div className="about-cta glass">
          <h2>Gear up with the ZNYK family</h2>
          <p>Join thousands of cricketers who trust us every season.</p>
          <Link to="/shop" className="btn btn-primary">
            Explore the Store →
          </Link>
        </div>
      </section>
    </div>
  );
}
