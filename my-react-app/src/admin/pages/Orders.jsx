import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, ShoppingBag } from 'lucide-react'
import { getRecentOrders } from '../../lib/adminApi'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getRecentOrders(25).then((data) => {
      setOrders(data || [])
      setLoading(false)
    })
  }, [])

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '26px', color: '#F5EFE0', fontWeight: 300 }}>Orders</h1>
        <p style={{ fontFamily: 'Jost, sans-serif', fontSize: '11px', color: 'rgba(212,184,150,0.35)', marginTop: '3px' }}>
          Recent customer orders
        </p>
      </div>

      <div style={{ background: '#1A0E08', border: '1px solid rgba(201,168,76,0.08)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '60px', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '24px', height: '24px', border: '2px solid #C9A84C', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : orders.length === 0 ? (
          <div style={{ padding: '56px', textAlign: 'center' }}>
            <ShoppingBag size={28} color="rgba(212,184,150,0.35)" />
            <p style={{ color: 'rgba(212,184,150,0.3)', fontFamily: 'Jost, sans-serif', fontSize: '12px', marginTop: '12px' }}>No orders available yet</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(201,168,76,0.07)' }}>
                {['Order ID', 'Customer', 'Total', 'Date'].map((head) => (
                  <th key={head} style={{ padding: '10px 14px', textAlign: 'left', fontFamily: 'Jost, sans-serif', fontSize: '9px', letterSpacing: '0.35em', textTransform: 'uppercase', color: 'rgba(212,184,150,0.35)', fontWeight: 400 }}>{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} style={{ borderBottom: '1px solid rgba(201,168,76,0.04)' }}>
                  <td style={{ padding: '12px 14px', color: 'rgba(201,168,76,0.75)', fontFamily: 'monospace', fontSize: '11px' }}>#{order.id.slice(-8).toUpperCase()}</td>
                  <td style={{ padding: '12px 14px', color: 'rgba(245,239,224,0.7)', fontFamily: 'Jost, sans-serif', fontSize: '12px' }}>{order.user_email || '—'}</td>
                  <td style={{ padding: '12px 14px', color: '#C9A84C', fontFamily: "'Cormorant Garamond', serif", fontSize: '16px' }}>₹{Number(order.total || 0).toLocaleString('en-IN')}</td>
                  <td style={{ padding: '12px 14px', color: 'rgba(212,184,150,0.3)', fontFamily: 'Jost, sans-serif', fontSize: '11px' }}>{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
