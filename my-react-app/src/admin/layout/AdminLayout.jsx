import React, { useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Layers, ListTree, Package,
  ShoppingBag, LogOut, ChevronRight, ExternalLink,
} from 'lucide-react'
import { useAdmin } from '../AdminContext'

const NAV = [
  { icon: LayoutDashboard, label: 'Overview',       path: '/admin',             end: true },
  { icon: Layers,          label: 'Categories',     path: '/admin/categories',  end: false },
  { icon: ListTree,        label: 'Subcategories',  path: '/admin/subcategories', end: false },
  { icon: Package,         label: 'Products',       path: '/admin/products',    end: false },
  { icon: ShoppingBag,     label: 'Orders',         path: '/admin/orders',      end: false },
]

const PAGE_TITLES = {
  '/admin': 'Overview',
  '/admin/categories': 'Categories',
  '/admin/subcategories': 'Subcategories',
  '/admin/products': 'Products',
  '/admin/products/new': 'New Product',
  '/admin/orders': 'Orders',
}

export default function AdminLayout({ children }) {
  const { adminUser, logout } = useAdmin()
  const [collapsed, setCollapsed] = useState(false)
  const navigate  = useNavigate()
  const location  = useLocation()
  const title     = Object.entries(PAGE_TITLES)
    .findLast(([k]) => location.pathname.startsWith(k))?.[1] || 'Admin'

  const handleLogout = async () => {
    await logout()
    navigate('/admin')
  }

  const S = {
    wrap:    { display: 'flex', height: '100vh', background: '#0A0603', overflow: 'hidden', fontFamily: 'Jost, sans-serif' },
    main:    { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 },
    topbar:  { height: '60px', background: '#130B06', borderBottom: '1px solid rgba(201,168,76,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', flexShrink: 0 },
    content: { flex: 1, overflowY: 'auto', padding: '28px 28px 40px', background: '#0A0603' },
  }

  return (
    <div style={S.wrap}>
      {/* ── Sidebar ── */}
      <motion.aside
        animate={{ width: collapsed ? 68 : 240 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', background: '#130B06', borderRight: '1px solid rgba(201,168,76,0.07)', position: 'relative', zIndex: 20 }}
      >
        {/* Logo row */}
        <div style={{ height: '60px', display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px', borderBottom: '1px solid rgba(201,168,76,0.07)', overflow: 'hidden', flexShrink: 0 }}>
          <div style={{ flexShrink: 0, width: '34px', height: '34px', border: '1px solid rgba(201,168,76,0.4)', transform: 'rotate(45deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(201,168,76,0.04)' }}>
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '16px', color: '#C9A84C', transform: 'rotate(-45deg)', display: 'block' }}>ز</span>
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '16px', fontWeight: 300, color: '#F5EFE0', letterSpacing: '0.12em' }}>
                  Zahabi <span style={{ color: '#C9A84C' }}>Texia</span>
                </div>
                <div style={{ fontSize: '8px', letterSpacing: '0.35em', color: 'rgba(201,168,76,0.35)', textTransform: 'uppercase', marginTop: '2px' }}>Admin</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{ position: 'absolute', top: '74px', right: '-11px', width: '22px', height: '22px', background: '#1A0E08', border: '1px solid rgba(201,168,76,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 30, color: 'rgba(201,168,76,0.5)' }}
        >
          <ChevronRight size={11} style={{ transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.3s' }} />
        </button>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
          {NAV.map(({ icon: Icon, label, path, end }) => (
            <NavLink key={path} to={path} end={end}>
              {({ isActive }) => (
                <div
                  title={collapsed ? label : undefined}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px 12px', marginBottom: '2px',
                    borderLeft: `2px solid ${isActive ? '#C9A84C' : 'transparent'}`,
                    background: isActive ? 'rgba(201,168,76,0.08)' : 'transparent',
                    color: isActive ? '#C9A84C' : 'rgba(212,184,150,0.35)',
                    cursor: 'pointer', transition: 'all 0.2s', borderRadius: '0 2px 2px 0',
                    textDecoration: 'none', position: 'relative',
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = 'rgba(212,184,150,0.7)' }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = 'rgba(212,184,150,0.35)' }}
                >
                  <Icon size={17} style={{ flexShrink: 0 }} />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ fontSize: '12px', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {/* Tooltip when collapsed */}
                  {collapsed && (
                    <div style={{
                      position: 'absolute', left: '52px', background: '#1A0E08',
                      border: '1px solid rgba(201,168,76,0.15)', padding: '6px 12px',
                      fontSize: '11px', color: '#F5EFE0', whiteSpace: 'nowrap',
                      pointerEvents: 'none', opacity: 0, transition: 'opacity 0.2s',
                      zIndex: 50,
                    }}
                      className="sidebar-tooltip"
                    >{label}</div>
                  )}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div style={{ padding: '12px', borderTop: '1px solid rgba(201,168,76,0.07)', flexShrink: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div style={{ flexShrink: 0, width: '32px', height: '32px', background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Cormorant Garamond', serif", fontSize: '14px', color: '#C9A84C' }}>
              {(adminUser?.adminData?.name?.[0] || 'A').toUpperCase()}
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ overflow: 'hidden', minWidth: 0 }}>
                  <div style={{ fontSize: '11px', color: 'rgba(245,239,224,0.8)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {adminUser?.adminData?.name || 'Admin'}
                  </div>
                  <div style={{ fontSize: '9px', color: 'rgba(201,168,76,0.35)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {adminUser?.email}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(212,184,150,0.3)', cursor: 'pointer', background: 'none', border: 'none', padding: '4px', fontSize: '11px', transition: 'color 0.2s', width: '100%' }}
            onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(212,184,150,0.3)'}
          >
            <LogOut size={14} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* ── Main area ── */}
      <div style={S.main}>
        {/* Topbar */}
        <header style={S.topbar}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px' }}>
            <span style={{ color: 'rgba(212,184,150,0.3)' }}>Admin</span>
            <ChevronRight size={11} style={{ color: 'rgba(212,184,150,0.2)' }} />
            <span style={{ color: 'rgba(245,239,224,0.6)', fontFamily: "'Cormorant Garamond', serif", fontSize: '14px' }}>{title}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <a href="/" target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'rgba(201,168,76,0.45)', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#C9A84C'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(201,168,76,0.45)'}
            >
              <ExternalLink size={11} /> View Live Site
            </a>
            <div style={{ width: '1px', height: '14px', background: 'rgba(201,168,76,0.1)' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80' }} />
              <span style={{ fontSize: '10px', color: 'rgba(212,184,150,0.35)', letterSpacing: '0.15em' }}>LIVE</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={S.content}>{children}</main>
      </div>

      <style>{`
        nav a:hover .sidebar-tooltip { opacity: 1 !important; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0A0603; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.2); border-radius: 2px; }
      `}</style>
    </div>
  )
}