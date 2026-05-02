import React, { useState } from "react";
import { useAuth } from "../Context/AuthContext";

export default function Login({ onSwitch, onSuccess, onClose }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(form);
      onSuccess?.();
    } catch (err) {
      setError(err.message || "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card auth-card--login">
      <button type="button" className="auth-card__close" onClick={onClose} aria-label="Close login popup">
        ×
      </button>

      <div className="auth-card__header">
        <p className="auth-card__eyebrow">Welcome back</p>
        <h2 id="login-title">Sign in to your account</h2>
        <p>Access your order history, curated collection, and artisan stories.</p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <label className="auth-field">
          <span>Email Address</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="auth-field">
          <span>Password</span>
          <div className="auth-password">
            <input
              type={showPass ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
            <button type="button" className="auth-password__toggle" onClick={() => setShowPass((state) => !state)}>
              {showPass ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        <p className={`auth-field__error ${error ? "is-visible" : ""}`} aria-live="polite">
          {error || "\u00A0"}
        </p>

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Signing In..." : "Login"}
        </button>
      </form>

      <p className="auth-switch">
        Don’t have an account? <button type="button" onClick={onSwitch}>Sign up</button>
      </p>

      <div className="auth-divider"><span>secure access</span></div>
      <p className="auth-note">Secure access powered by Supabase authentication.</p>
    </div>
  );
}