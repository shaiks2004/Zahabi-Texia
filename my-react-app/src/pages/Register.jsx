import React, { useState } from "react";
import { useAuth } from "../Context/AuthContext";

export default function Register({ onSwitch, onSuccess, onClose }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPass, setShowPass] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirm) return setError("Passwords do not match");
    if (form.password.length < 8) return setError("Password must be at least 8 characters");
    if (!agree) return setError("Please accept the terms to continue");

    setLoading(true);
    setError("");

    try {
      await register({ name: form.name, email: form.email, password: form.password });
      onSuccess?.();
    } catch (err) {
      setError(err.message || "Unable to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card auth-card--register">
      <button type="button" className="auth-card__close" onClick={onClose} aria-label="Close signup popup">
        ×
      </button>

      <div className="auth-card__header">
        <p className="auth-card__eyebrow">Join our family</p>
        <h2 id="register-title">Create your account</h2>
        <p>Sign up to explore collections, save favorites, and receive updates.</p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <label className="auth-field">
          <span>Full Name</span>
          <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Priya Sharma" required />
        </label>

        <label className="auth-field">
          <span>Email Address</span>
          <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
        </label>

        <label className="auth-field">
          <span>Password</span>
          <div className="auth-password">
            <input
              type={showPass ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Min. 8 characters"
              required
            />
            <button type="button" className="auth-password__toggle" onClick={() => setShowPass((state) => !state)}>
              {showPass ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        <label className="auth-field">
          <span>Confirm Password</span>
          <input type="password" name="confirm" value={form.confirm} onChange={handleChange} placeholder="Re-enter password" required />
        </label>

        <label className="auth-check">
          <input type="checkbox" checked={agree} onChange={() => setAgree((state) => !state)} />
          <span>I agree to the Terms of Service and Privacy Policy</span>
        </label>

        <p className={`auth-field__error ${error ? "is-visible" : ""}`} aria-live="polite">
          {error || "\u00A0"}
        </p>

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Creating Account..." : "Sign Up"}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <button type="button" onClick={onSwitch}>Login</button>
      </p>

      <div className="auth-divider"><span>secure signup</span></div>
      <p className="auth-note">Professional signup popup styled with your gold/cream/bark theme.</p>
    </div>
  );
}