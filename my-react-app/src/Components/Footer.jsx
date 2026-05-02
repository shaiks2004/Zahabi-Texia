import React, { useState } from 'react';
import { motion } from 'framer-motion';

const footerLinks = {
  Explore: ['All Collections', 'New Arrivals', 'Bestsellers', 'Limited Editions', 'Gift Sets'],
  Craft: ['Block Printing', 'Kalamkari', 'Ikat Weaves', 'Phulkari', 'Hand-Loomed'],
  Company: ['About Zahabi', 'Our Artisans', 'Sustainability', 'Press & Media', 'Careers'],
  Support: ['Track Order', 'Shipping Policy', 'Return Policy', 'Care Guide', 'FAQs'],
};

const socialLinks = [
  { label: 'Instagram', icon: '◈', href: '#' },
  { label: 'Pinterest', icon: '◉', href: '#' },
  { label: 'Facebook', icon: '⊞', href: '#' },
  { label: 'YouTube', icon: '▶', href: '#' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer id="contact" className="bg-charcoal relative overflow-hidden">
      {/* Woven texture */}
      <div className="absolute inset-0 texture-weave opacity-20" />

      {/* Contact / Newsletter band */}
      <div className="relative z-10 border-b border-gold/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div>
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="heading-display text-3xl md:text-4xl text-cream mb-3"
              >
                Receive Stories of
                <br />
                <span className="text-shimmer italic">Craft & Heritage</span>
              </motion.h3>
              <p className="font-body text-sand/70 text-sm leading-relaxed max-w-sm">
                Join 12,000+ patrons who receive early access to collections, artisan spotlights, and care guides.
              </p>
            </div>

            {/* Right: Newsletter form */}
            <div>
              {subscribed ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-4 p-6 border border-gold/20 bg-gold/5"
                >
                  <span className="text-gold text-2xl">✓</span>
                  <div>
                    <p className="font-display text-lg text-cream">Welcome to the family!</p>
                    <p className="font-body text-xs text-sand/60 mt-1">Expect your first story soon.</p>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    required
                    className="flex-1 px-5 py-4 bg-transparent border border-gold/20 text-cream placeholder-sand/40 font-body text-sm focus:outline-none focus:border-gold transition-colors duration-300"
                  />
                  <button
                    type="submit"
                    className="px-8 py-4 bg-gold text-bark-dark font-body text-xs tracking-[0.2em] uppercase font-medium hover:bg-gold-light transition-colors duration-300 whitespace-nowrap"
                  >
                    Subscribe
                  </button>
                </form>
              )}
              <p className="font-body text-[10px] text-sand/30 mt-3 tracking-wide">
                No spam. Unsubscribe any time. We value your trust.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-16">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-10">
          {/* Brand column */}
          <div className="md:col-span-2">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 border border-gold/40 rotate-45 flex items-center justify-center">
                <span className="text-gold text-sm font-display -rotate-45">ز</span>
              </div>
              <div>
                <div className="font-display text-xl font-light tracking-[0.15em] text-cream leading-none">
                  Zahabi<span className="text-gold"> Texia</span>
                </div>
                <div className="font-body text-[9px] tracking-[0.3em] text-sand/50 uppercase mt-0.5">
                  Golden Textile Artistry
                </div>
              </div>
            </div>
            <p className="font-body text-sand/60 text-xs leading-relaxed mb-6 max-w-xs">
              Connecting India's finest artisans with patrons who appreciate the irreplaceable value of human hands and heritage skill.
            </p>

            {/* Contact details */}
            <div className="flex flex-col gap-2 mb-8">
              {[
                { label: 'Email', value: 'hello@zahabitexia.com' },
                { label: 'Phone', value: '+91 98765 43210' },
                { label: 'Studio', value: 'Jaipur, Rajasthan, India' },
              ].map(c => (
                <div key={c.label} className="flex items-baseline gap-2">
                  <span className="font-body text-[9px] tracking-[0.3em] text-gold/50 uppercase w-12">{c.label}</span>
                  <span className="font-body text-xs text-sand/70">{c.value}</span>
                </div>
              ))}
            </div>

            {/* Social icons */}
            <div className="flex items-center gap-3">
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 border border-gold/20 flex items-center justify-center text-gold/50 hover:text-gold hover:border-gold hover:bg-gold/10 transition-all duration-300 text-sm"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading} className="md:col-span-1">
              <h4 className="font-body text-[10px] tracking-[0.4em] text-gold uppercase mb-5">{heading}</h4>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="font-body text-xs text-sand/50 hover:text-gold transition-colors duration-300 tracking-wide"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 border-t border-gold/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-body text-[10px] tracking-wide text-sand/30">
            © {new Date().getFullYear()} Zahabi Texia Pvt. Ltd. All rights reserved.
          </p>
          <div className="flex items-center gap-1">
            <div className="w-4 h-px bg-gold/20" />
            <span className="font-body text-[10px] tracking-[0.3em] text-gold/30 uppercase mx-2">
              Golden Standards in Textile Artistry
            </span>
            <div className="w-4 h-px bg-gold/20" />
          </div>
          <div className="flex gap-6">
            {['Privacy', 'Terms', 'Cookies'].map(l => (
              <a key={l} href="#" className="font-body text-[10px] tracking-wide text-sand/30 hover:text-gold/60 transition-colors duration-300">
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
