import React, { useState } from 'react';
import { motion } from 'framer-motion';

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'Shop', href: '#products' },
  { label: 'Category', href: '#category' },
  { label: 'More', href: '#more' },
  { label: 'About Us', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export default function Header({ onAuth, onEnquiry }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleAction = (action) => {
    action?.();
    setMenuOpen(false);
  };

  return (
    <header id="home" className="site-header">
      <div className="site-header__backdrop" />
      <div className="site-header__inner">
        <a className="brand" href="#home" aria-label="Zahabi Texia home">
          <span className="brand__mark">ز</span>
          <span className="brand__text">
            <strong>Zahabi</strong>
            <em>Texia</em>
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          {navItems.map((item) => (
            <a key={item.label} href={item.href} className="site-nav__link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="site-actions">
          <a className="btn btn--ghost" href="/admin">
            Admin
          </a>
          <button type="button" className="btn btn--ghost" onClick={() => handleAction(onEnquiry)}>
            Enquiry
          </button>
          <button type="button" className="btn btn--solid" onClick={() => handleAction(onAuth)}>
            Login / Sign Up
          </button>
          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className="site-header__hero">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="eyebrow">Handcrafted heritage with a modern face</p>
          <h1>
            Elevate Indian
            <span> Textile Craft</span>
          </h1>
          <p className="hero-copy__text">
            Discover premium textiles, artisan stories, and timeless collections curated in a warm gold and cream palette.
          </p>
          <div className="hero-copy__actions">
            <button type="button" className="btn btn--solid" onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
              Shop
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}>
              About Us
            </button>
          </div>
        </motion.div>

        <motion.div
          className="hero-card"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <div className="hero-card__image" />
          <div className="hero-card__content">
            <p>Featured Craft</p>
            <h2>Rooted in Tradition</h2>
            <span>Limited pieces crafted with natural materials.</span>
          </div>
        </motion.div>
      </div>

      <div className="site-header__stats">
        {[
          ['250+', 'Artisans'],
          ['18', 'Crafts'],
          ['40k+', 'Pieces'],
          ['100%', 'Natural Materials'],
        ].map(([value, label]) => (
          <div key={label} className="stat-card">
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {menuOpen && (
        <div className="site-mobile-menu">
          {navItems.map((item) => (
            <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
          <div className="site-mobile-menu__actions">
            <a className="btn btn--ghost" href="/admin" onClick={() => setMenuOpen(false)}>
              Admin
            </a>
            <button type="button" className="btn btn--ghost" onClick={() => handleAction(onEnquiry)}>
              Enquiry
            </button>
            <button type="button" className="btn btn--solid" onClick={() => handleAction(onAuth)}>
              Login / Sign Up
            </button>
          </div>
        </div>
      )}
    </header>
  );
}