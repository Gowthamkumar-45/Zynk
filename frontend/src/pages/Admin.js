import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import {
  getAdminStats,
  getAdminProducts,
  getAdminOrders,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  updateAdminOrder,
  getCategories,
} from "../api/api";
import "./Admin.css";

const formatINR = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

/* Animated count-up number. */
function CountUp({ value, prefix = "" }) {
  const [n, setN] = useState(0);
  const raf = useRef();
  useEffect(() => {
    const target = Number(value) || 0;
    const start = performance.now();
    const dur = 900;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(target * eased);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value]);
  return (
    <>
      {prefix}
      {Math.round(n).toLocaleString("en-IN")}
    </>
  );
}

const EMPTY_PRODUCT = {
  name: "",
  brand: "",
  category: "",
  short_description: "",
  description: "",
  price: "",
  discount_price: "",
  image_url: "",
  stock: "",
  rating: "4.5",
  is_featured: false,
  is_active: true,
};

export default function Admin() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // product being edited / created

  const reload = async () => {
    setLoading(true);
    const [s, p, o, c] = await Promise.all([
      getAdminStats().catch(() => null),
      getAdminProducts().catch(() => []),
      getAdminOrders().catch(() => []),
      getCategories().catch(() => []),
    ]);
    setStats(s);
    setProducts(p);
    setOrders(o);
    setCategories(c);
    setLoading(false);
  };

  useEffect(() => {
    reload();
  }, []);

  const saveProduct = async (form) => {
    const payload = {
      ...form,
      price: Number(form.price),
      discount_price: form.discount_price ? Number(form.discount_price) : null,
      stock: Number(form.stock),
      rating: Number(form.rating),
      category: Number(form.category),
    };
    if (form.id) await updateAdminProduct(form.id, payload);
    else await createAdminProduct(payload);
    setModal(null);
    reload();
  };

  const removeProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await deleteAdminProduct(id);
    reload();
  };

  const changeStatus = async (id, status) => {
    await updateAdminOrder(id, { status });
    setOrders((o) => o.map((x) => (x.id === id ? { ...x, status } : x)));
  };

  if (loading) return <Loader label="Loading dashboard…" />;

  return (
    <div className="admin page-enter">
      {/* Sidebar */}
      <aside className="admin__side">
        <Link to="/" className="admin__brand">
          <span>🏏</span> ZNYK <b>Admin</b>
        </Link>
        <nav>
          {[
            ["dashboard", "📊", "Dashboard"],
            ["products", "📦", "Products"],
            ["orders", "🧾", "Orders"],
          ].map(([key, icon, label]) => (
            <button
              key={key}
              className={`admin__navlink ${tab === key ? "is-active" : ""}`}
              onClick={() => setTab(key)}
            >
              <span>{icon}</span> {label}
            </button>
          ))}
        </nav>
        <div className="admin__user">
          <div className="admin__avatar">{(user?.name || "A")[0].toUpperCase()}</div>
          <div className="admin__user-meta">
            <strong>{user?.name}</strong>
            <span>Administrator</span>
          </div>
        </div>
        <button className="admin__logout" onClick={logout}>
          ⎋ Sign out
        </button>
      </aside>

      {/* Main */}
      <main className="admin__main">
        {tab === "dashboard" && <Dashboard stats={stats} onTab={setTab} />}
        {tab === "products" && (
          <Products
            products={products}
            onNew={() => setModal({ ...EMPTY_PRODUCT })}
            onEdit={(p) => setModal(toForm(p))}
            onDelete={removeProduct}
          />
        )}
        {tab === "orders" && <Orders orders={orders} onStatus={changeStatus} />}
      </main>

      {modal && (
        <ProductModal
          initial={modal}
          categories={categories}
          onClose={() => setModal(null)}
          onSave={saveProduct}
        />
      )}
    </div>
  );
}

function toForm(p) {
  return {
    id: p.id,
    name: p.name || "",
    brand: p.brand || "",
    category: p.category || "",
    short_description: p.short_description || "",
    description: p.description || "",
    price: p.price ?? "",
    discount_price: p.discount_price ?? "",
    image_url: p.image_url || "",
    stock: p.stock ?? "",
    rating: p.rating ?? "4.5",
    is_featured: !!p.is_featured,
    is_active: p.is_active !== false,
  };
}

/* ---------- Dashboard ---------- */
function Dashboard({ stats, onTab }) {
  const cards = [
    { label: "Revenue", value: stats?.total_revenue, prefix: "₹", icon: "💰", accent: "a" },
    { label: "Orders", value: stats?.total_orders, icon: "🧾", accent: "b" },
    { label: "Products", value: stats?.total_products, icon: "📦", accent: "c" },
    { label: "Messages", value: stats?.total_messages, icon: "✉️", accent: "d" },
  ];
  const statusCounts = stats?.status_counts || {};

  return (
    <>
      <header className="admin__head">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back — here's how the store is doing.</p>
        </div>
      </header>

      <div className="admin__cards">
        {cards.map((c, i) => (
          <div className={`admin__card admin__card--${c.accent}`} key={c.label} style={{ animationDelay: `${i * 70}ms` }}>
            <span className="admin__card-icon">{c.icon}</span>
            <span className="admin__card-value">
              <CountUp value={c.value} prefix={c.prefix || ""} />
            </span>
            <span className="admin__card-label">{c.label}</span>
          </div>
        ))}
      </div>

      <div className="admin__grid2">
        <section className="admin__panel">
          <h3>Orders by status</h3>
          <div className="admin__bars">
            {ORDER_STATUSES.map((s) => {
              const count = statusCounts[s] || 0;
              const max = Math.max(1, ...ORDER_STATUSES.map((x) => statusCounts[x] || 0));
              return (
                <div className="admin__bar-row" key={s}>
                  <span className="admin__bar-label">{s}</span>
                  <div className="admin__bar-track">
                    <div className="admin__bar-fill" style={{ width: `${(count / max) * 100}%` }} />
                  </div>
                  <span className="admin__bar-count">{count}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="admin__panel">
          <div className="admin__panel-head">
            <h3>Low stock</h3>
            <button className="admin__link" onClick={() => onTab("products")}>Manage →</button>
          </div>
          <ul className="admin__list">
            {(stats?.low_stock || []).map((p) => (
              <li key={p.id}>
                <span className="admin__list-name">{p.name}</span>
                <span className={`admin__pill ${p.stock < 30 ? "is-low" : ""}`}>{p.stock} left</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="admin__panel">
        <h3>Recent orders</h3>
        <OrderTable orders={stats?.recent_orders || []} />
      </section>
    </>
  );
}

/* ---------- Products ---------- */
function Products({ products, onNew, onEdit, onDelete }) {
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())),
    [products, q]
  );
  return (
    <>
      <header className="admin__head">
        <div>
          <h1>Products</h1>
          <p>{products.length} items in the catalogue.</p>
        </div>
        <div className="admin__head-actions">
          <input
            className="admin__search"
            placeholder="Search products…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn btn-primary" onClick={onNew}>+ New Product</button>
        </div>
      </header>

      <div className="admin__table-wrap admin__panel">
        <table className="admin__table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="admin__cell-product">
                    <img src={p.image_url} alt="" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
                    <div>
                      <strong>{p.name}</strong>
                      <small>{p.brand}</small>
                    </div>
                  </div>
                </td>
                <td>{p.category_name}</td>
                <td>{formatINR(p.discount_price || p.price)}</td>
                <td><span className={`admin__pill ${p.stock < 30 ? "is-low" : ""}`}>{p.stock}</span></td>
                <td>
                  {p.is_active ? <span className="admin__tag is-on">Active</span> : <span className="admin__tag">Hidden</span>}
                  {p.is_featured && <span className="admin__tag is-feat">★</span>}
                </td>
                <td className="admin__row-actions">
                  <button onClick={() => onEdit(p)} title="Edit">✏️</button>
                  <button onClick={() => onDelete(p.id)} title="Delete">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------- Orders ---------- */
function Orders({ orders, onStatus }) {
  return (
    <>
      <header className="admin__head">
        <div>
          <h1>Orders</h1>
          <p>{orders.length} orders placed.</p>
        </div>
      </header>
      <div className="admin__table-wrap admin__panel">
        <OrderTable orders={orders} onStatus={onStatus} />
      </div>
    </>
  );
}

function OrderTable({ orders, onStatus }) {
  if (!orders.length)
    return <p className="admin__empty">No orders yet.</p>;
  return (
    <table className="admin__table">
      <thead>
        <tr>
          <th>#</th>
          <th>Customer</th>
          <th>Items</th>
          <th>Total</th>
          <th>Status</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td>#{o.id}</td>
            <td>
              <strong>{o.full_name}</strong>
              <small className="admin__muted"> {o.email}</small>
            </td>
            <td>{o.items?.length ?? "—"}</td>
            <td>{formatINR(o.total_amount)}</td>
            <td>
              {onStatus ? (
                <select
                  className={`admin__status admin__status--${o.status}`}
                  value={o.status}
                  onChange={(e) => onStatus(o.id, e.target.value)}
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <span className={`admin__status admin__status--${o.status}`}>{o.status}</span>
              )}
            </td>
            <td className="admin__muted">{new Date(o.created_at).toLocaleDateString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- Product modal ---------- */
function ProductModal({ initial, categories, onClose, onSave }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSave(form);
    } catch {
      setBusy(false);
      alert("Could not save product. Check the fields and try again.");
    }
  };
  return (
    <div className="admin__modal-overlay" onClick={onClose}>
      <div className="admin__modal glass" onClick={(e) => e.stopPropagation()}>
        <h3>{form.id ? "Edit product" : "New product"}</h3>
        <form onSubmit={submit}>
          <div className="admin__form-grid">
            <label className="admin__field span2">
              <span>Name</span>
              <input name="name" value={form.name} onChange={change} required />
            </label>
            <label className="admin__field">
              <span>Brand</span>
              <input name="brand" value={form.brand} onChange={change} />
            </label>
            <label className="admin__field">
              <span>Category</span>
              <select name="category" value={form.category} onChange={change} required>
                <option value="">Select…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="admin__field">
              <span>Price (₹)</span>
              <input name="price" type="number" value={form.price} onChange={change} required />
            </label>
            <label className="admin__field">
              <span>Discount price (₹)</span>
              <input name="discount_price" type="number" value={form.discount_price} onChange={change} />
            </label>
            <label className="admin__field">
              <span>Stock</span>
              <input name="stock" type="number" value={form.stock} onChange={change} required />
            </label>
            <label className="admin__field">
              <span>Rating</span>
              <input name="rating" type="number" step="0.1" max="5" value={form.rating} onChange={change} />
            </label>
            <label className="admin__field span2">
              <span>Image URL</span>
              <input name="image_url" value={form.image_url} onChange={change} />
            </label>
            <label className="admin__field span2">
              <span>Short description</span>
              <input name="short_description" value={form.short_description} onChange={change} />
            </label>
            <label className="admin__field span2">
              <span>Description</span>
              <textarea name="description" rows="3" value={form.description} onChange={change} />
            </label>
            <label className="admin__check">
              <input name="is_featured" type="checkbox" checked={form.is_featured} onChange={change} />
              Featured
            </label>
            <label className="admin__check">
              <input name="is_active" type="checkbox" checked={form.is_active} onChange={change} />
              Active
            </label>
          </div>
          <div className="admin__modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? "Saving…" : "Save product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
