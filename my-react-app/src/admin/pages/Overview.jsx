import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import { Package, Layers, ShoppingBag, TrendingUp } from 'lucide-react'
import {
  getStats, getRevenueByDay, getProductsByCategory, getRecentOrders,
} from '../../lib/adminApi'

const PIE_COLORS = ['#C9A84C', '#B85C38', '#A8893D', '#D4795A', '#5C3D2E', '#8B3E22']

const StatCard = ({ icon: Icon, label, value, sub, accent, delay }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    style={{ background: '#1A0E08', border: '1px solid rgba(201,168,76,0.08)', padding: '20px', position: 'relative', overflow: 'hidden', cursor: 'default' }}
    whileHover={{ borderColor: 'rgba(201,168,76,0.2)' }}
  >
    <div style={{ position: 'absolute', top: '-8px', right: '-8px', opacity: 0.05 }}>
      <Icon size={72} color={accent} />
    </div>
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
      <div style={{ width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${accent}25`, background: `${accent}08`, flexShrink: 0 }}>
        <Icon size={16} color={accent} />
      </div>
      <div>
        <div style={{ fontFamily: 'Jost, sans-serif', fontSize: '9px', letterSpacing: '0.35em', textTransform: 'uppercase', color: 'rgba(212,184,150,0.45)', marginBottom: '4px' }}>{label}</div>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '26px', color: '#F5EFE0', fontWeight: 500 }}>{value}</div>
        {sub && <div style={{ fontSize: '10px', color: 'rgba(212,184,150,0.3)', marginTop: '2px' }}>{sub}</div>}
      </div>
    </div>
  </motion.div>
)

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#1A0E08', border: '1px solid rgba(201,168,76,0.2)', padding: '10px 14px' }}>
      <p style={{ fontFamily: 'Jost, sans-serif', fontSize: '10px', color: 'rgba(212,184,150,0.5)', marginBottom: '4px' }}>{label}</p>
      <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '16px', color: '#C9A84C' }}>
        ₹{Number(payload[0].value).toLocaleString('en-IN')}
      </p>
    </div>
  )
}

const STATUS_STYLE = {
  delivered: { bg: 'rgba(74,222,128,0.08)', color: '#4ade80' },
  shipped:   { bg: 'rgba(96,165,250,0.08)', color: '#60a5fa' },
  confirmed: { bg: 'rgba(201,168,76,0.08)', color: '#C9A84C' },
  cancelled: { bg: 'rgba(248,113,113,0.08)', color: '#f87171' },
  pending:   { bg: 'rgba(212,184,150,0.06)', color: 'rgba(212,184,150,0.45)' },
}

export default function Overview() {
  const [stats,    setStats]    = useState({ products: 0, categories: 0, subcategories: 0, orders: 0, revenue: 0 })
  const [revData,  setRevData]  = useState([])
  const [catData,  setCatData]  = useState([])
  const [orders,   setOrders]   = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getRevenueByDay(7), getProductsByCategory(), getRecentOrders(6)])
      .then(([s, rev, cats, ord]) => {
        setStats(s); setRevData(rev); setCatData(cats); setOrders(ord)
        setLoading(false)
      })
  }, [])

  const cards = [
    { icon: Package,     label: 'Total Products',  value: stats.products,    accent: '#C9A84C', sub: 'In catalogue' },
    { icon: Layers,      label: 'Categories',      value: stats.categories,  accent: '#B85C38', sub: `${stats.subcategories} subcategories` },
    { icon: ShoppingBag, label: 'Total Orders',    value: stats.orders,      accent: '#A8893D', sub: 'All time' },
    { icon: TrendingUp,  label: 'Total Revenue',   value: `₹${Number(stats.revenue).toLocaleString('en-IN')}`, accent: '#5C8A3E', sub: 'All time' },
  ]

  const axisStyle = { fontFamily: 'Jost, sans-serif', fontSize: 10, fill: 'rgba(212,184,150,0.35)' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '26px', color: '#F5EFE0', fontWeight: 300 }}>Dashboard Overview</h1>
          <p style={{ fontFamily: 'Jost, sans-serif', fontSize: '11px', color: 'rgba(212,184,150,0.35)', marginTop: '3px' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        {cards.map((c, i) => <StatCard key={c.label} {...c} delay={i * 0.07} />)}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        {/* Revenue Chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          style={{ background: '#1A0E08', border: '1px solid rgba(201,168,76,0.08)', padding: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '16px', color: '#F5EFE0', fontWeight: 300 }}>Revenue — Last 7 Days</h3>
            <p style={{ fontSize: '10px', color: 'rgba(212,184,150,0.35)', marginTop: '2px' }}>Daily breakdown</p>
          </div>
          {revData.some(d => d.revenue > 0) ? (
            <ResponsiveContainer width="100%" height={190}>
              <AreaChart data={revData} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
                <defs>
                  <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#C9A84C" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.06)" />
                <XAxis dataKey="date" tick={axisStyle} axisLine={false} tickLine={false} />
                <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#C9A84C" strokeWidth={1.5} fill="url(#goldArea)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: '190px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(212,184,150,0.2)', fontSize: '12px' }}>
              No orders yet — chart will populate here
            </div>
          )}
        </motion.div>

        {/* Products by Category */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          style={{ background: '#1A0E08', border: '1px solid rgba(201,168,76,0.08)', padding: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '16px', color: '#F5EFE0', fontWeight: 300 }}>Products by Category</h3>
            <p style={{ fontSize: '10px', color: 'rgba(212,184,150,0.35)', marginTop: '2px' }}>Distribution</p>
          </div>
          {catData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie data={catData} cx="50%" cy="50%" innerRadius={38} outerRadius={58}
                    dataKey="count" nameKey="name" paddingAngle={3}>
                    {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1A0E08', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 0, fontFamily: 'Jost, sans-serif', fontSize: 11 }}
                    itemStyle={{ color: '#F5EFE0' }} labelStyle={{ color: '#C9A84C' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
                {catData.slice(0, 4).map((c, i) => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '8px', flexShrink: 0, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span style={{ fontSize: '10px', color: 'rgba(212,184,150,0.5)', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</span>
                    <span style={{ fontSize: '10px', color: 'rgba(245,239,224,0.5)' }}>{c.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ height: '190px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(212,184,150,0.2)', fontSize: '12px', textAlign: 'center' }}>
              Add products to see<br />category distribution
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Orders */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
        style={{ background: '#1A0E08', border: '1px solid rgba(201,168,76,0.08)', padding: '20px' }}>
        <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '16px', color: '#F5EFE0', fontWeight: 300, marginBottom: '16px' }}>Recent Orders</h3>
        {orders.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'Jost, sans-serif' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(201,168,76,0.07)' }}>
                  {['Order ID', 'Customer', 'Total', 'Status', 'Date'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: '9px', letterSpacing: '0.35em', textTransform: 'uppercase', color: 'rgba(212,184,150,0.35)', fontWeight: 400 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map(o => {
                  const ss = STATUS_STYLE[o.status] || STATUS_STYLE.pending
                  return (
                    <tr key={o.id} style={{ borderBottom: '1px solid rgba(201,168,76,0.04)' }}>
                      <td style={{ padding: '10px 12px', fontSize: '11px', color: 'rgba(201,168,76,0.6)', fontFamily: 'monospace' }}>#{o.id.slice(-8).toUpperCase()}</td>
                      <td style={{ padding: '10px 12px', fontSize: '12px', color: 'rgba(245,239,224,0.6)' }}>{o.user_email || '—'}</td>
                      <td style={{ padding: '10px 12px', fontFamily: "'Cormorant Garamond', serif", fontSize: '15px', color: '#C9A84C' }}>₹{Number(o.total).toLocaleString('en-IN')}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{ padding: '3px 8px', fontSize: '9px', letterSpacing: '0.25em', textTransform: 'uppercase', background: ss.bg, color: ss.color }}>{o.status}</span>
                      </td>
                      <td style={{ padding: '10px 12px', fontSize: '11px', color: 'rgba(212,184,150,0.3)' }}>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '40px', textAlign: 'center', fontSize: '12px', color: 'rgba(212,184,150,0.25)' }}>
            No orders yet — they will appear here as customers place them
          </div>
        )}
      </motion.div>
    </div>
  )
}