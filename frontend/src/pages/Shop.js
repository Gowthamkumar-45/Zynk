import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import { getProducts, getCategories, getBrands } from "../api/api";
import "./Shop.css";

const SORTS = [
  { value: "", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price", label: "Price: Low → High" },
  { value: "-price", label: "Price: High → Low" },
  { value: "rating", label: "Top Rated" },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const search = params.get("search") || "";
  const ordering = params.get("ordering") || "";
  const brand = params.get("brand") || "";
  const onSale = params.get("on_sale") || "";
  const maxPrice = params.get("max_price") || "";

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
    getBrands().then(setBrands).catch(() => {});
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    const query = {};
    if (category) query.category = category;
    if (search) query.search = search;
    if (ordering) query.ordering = ordering;
    if (brand) query.brand = brand;
    if (onSale) query.on_sale = 1;
    if (maxPrice) query.max_price = maxPrice;
    getProducts(query)
      .then((data) => setProducts(data.results || data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, search, ordering, brand, onSale, maxPrice]);

  useEffect(() => {
    load();
  }, [load]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  return (
    <div className="page-enter">
      <section className="shop-hero">
        <div className="container">
          <span className="eyebrow">The Collection</span>
          <h1>Cricket Kits Store</h1>
          <p>
            {search
              ? `Results for “${search}”`
              : "Browse our full range of pro-grade cricket gear."}
          </p>
        </div>
      </section>

      <section className="container shop">
        {/* Sidebar filters */}
        <aside className="shop__filters">
          <div className="glass shop__filter-box">
            <h4>Categories</h4>
            <button
              className={`shop__filter ${!category ? "is-active" : ""}`}
              onClick={() => update("category", "")}
            >
              All Products
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                className={`shop__filter ${category === c.slug ? "is-active" : ""}`}
                onClick={() => update("category", c.slug)}
              >
                <span>{c.icon} {c.name}</span>
                <small>{c.product_count}</small>
              </button>
            ))}
          </div>

          <div className="glass shop__filter-box">
            <h4>Brand</h4>
            <select
              className="shop__select"
              value={brand}
              onChange={(e) => update("brand", e.target.value)}
            >
              <option value="">All brands</option>
              {brands.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name} ({b.count})
                </option>
              ))}
            </select>

            <h4 style={{ marginTop: 18 }}>Max price</h4>
            <select
              className="shop__select"
              value={maxPrice}
              onChange={(e) => update("max_price", e.target.value)}
            >
              <option value="">Any price</option>
              <option value="1000">Under ₹1,000</option>
              <option value="2500">Under ₹2,500</option>
              <option value="5000">Under ₹5,000</option>
              <option value="10000">Under ₹10,000</option>
            </select>

            <label className="shop__check">
              <input
                type="checkbox"
                checked={!!onSale}
                onChange={(e) => update("on_sale", e.target.checked ? "1" : "")}
              />
              On sale only 🔥
            </label>
          </div>
        </aside>

        {/* Main grid */}
        <div className="shop__main">
          <div className="shop__toolbar glass">
            <span className="shop__count">
              {loading ? "Loading…" : `${products.length} products`}
            </span>
            <div className="shop__sort">
              <label htmlFor="sort">Sort:</label>
              <select
                id="sort"
                value={ordering}
                onChange={(e) => update("ordering", e.target.value)}
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <Loader label="Fetching gear…" />
          ) : products.length === 0 ? (
            <div className="empty-state">
              <span className="emoji">🏏</span>
              <h3>No products found</h3>
              <p>Try a different category or search term.</p>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
