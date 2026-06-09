import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await login(form.email, form.password);
      navigate(user.is_staff ? "/admin" : redirectTo, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.detail || "Login failed. Try again.");
      setBusy(false);
    }
  };

  return (
    <div className="auth page-enter">
      <div className="auth__card glass">
        <div className="auth__brand">
          <span className="auth__logo">🏏</span>
          <h1>Welcome back</h1>
          <p>Sign in to your ZNYK Cricket account.</p>
        </div>

        <form onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={change} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" name="password" value={form.password} onChange={change} required />
          </div>

          {error && <div className="auth__error">{error}</div>}

          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p className="auth__alt">
          New to ZNYK? <Link to="/register">Create an account</Link>
        </p>
        <p className="auth__hint">Admin demo: admin@znyk.test / admin12345</p>
      </div>
    </div>
  );
}
