import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, Star, ToggleLeft, ToggleRight, Check } from 'lucide-react'
import { getProducts, getCategories, deleteProduct, upsertProduct } from '../../lib/adminApi'

const STATUS = {
  active: { color: '#4ade80', bg: 'rgba(74,222,128,0.08)' },
  inactive: { color: 'rgba(212,184,150,0.3)', bg: 'rgba(212,184,150,0.06)' },
}

export default function ManageProducts() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)

  const load = async () => {
    setLoading(true)
    const [{ data: productData }, { data: categoryData }] = await Promise.all([
      getProducts({ search, category_id: categoryFilter }),
      getCategories(),
    ])
    setProducts(productData || [])
    setCategories(categoryData || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [search, categoryFilter])

  const flash = (message) => {
    setToast(message)
    window.clearTimeout(window.__productToastTimer)
    window.__productToastTimer = window.setTimeout(() => setToast(''), 2500)
  }

  const handleDelete = async (id) => {
    await deleteProduct(id)
    setConfirmDelete(null)
    flash('Product deleted')
    load()
  }

  const toggleActive = async (product) => {
    await upsertProduct({ ...product, is_active: !product.is_active })
    flash('Product updated')
    load()
  }

  const filtered = useMemo(() => products, [products])

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '26px', color: '#F5EFE0', fontWeight: 300 }}>Products</h1>
          <p style={{ fontFamily: 'Jost, sans-serif', fontSize: '11px', color: 'rgba(212,184,150,0.35)', marginTop: '3px' }}>
            {filtered.length} products
          </p>
        </div>
        <button
          onClick={() => navigate('/admin/products/new')}
          style={{ padding: '10px 16px', background: '#C9A84C', color: '#2C1810', fontFamily: 'Jost, sans-serif', fontSize: '10px', letterSpacing: '0.25em', textTransform: 'uppercase', border: 'none', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
        >
          <Plus size={13} /> Add Product
        </button>
      </div>

      {toast && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.2)', fontFamily: 'Jost, sans-serif', fontSize: '11px', color: '#4ade80' }}>
          <Check size={13} /> {toast}
        </motion.div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: '12px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(212,184,150,0.35)' }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products"
            style={{ width: '100%', padding: '12px 14px 12px 38px', background: '#0D0805', border: '1px solid rgba(201,168,76,0.1)', color: '#F5EFE0', fontFamily: 'Jost, sans-serif', fontSize: '13px', outline: 'none' }}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{ padding: '12px 14px', background: '#0D0805', border: '1px solid rgba(201,168,76,0.1)', color: '#F5EFE0', fontFamily: 'Jost, sans-serif', fontSize: '13px', outline: 'none' }}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
      </div>

      <div style={{ background: '#1A0E08', border: '1px solid rgba(201,168,76,0.08)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '60px', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '24px', height: '24px', border: '2px solid #C9A84C', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '56px', textAlign: 'center' }}>
            <p style={{ color: 'rgba(212,184,150,0.3)', fontFamily: 'Jost, sans-serif', fontSize: '12px' }}>No products found</p>
            <button onClick={() => navigate('/admin/products/new')} style={{ marginTop: '12px', border: 'none', background: 'none', color: '#C9A84C', fontFamily: 'Jost, sans-serif', fontSize: '11px', cursor: 'pointer' }}>+ Add first product</button>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(201,168,76,0.07)' }}>
                {['Name', 'Category', 'Price', 'Status', 'Actions'].map((head) => (
                  <th key={head} style={{ padding: '10px 14px', textAlign: 'left', fontFamily: 'Jost, sans-serif', fontSize: '9px', letterSpacing: '0.35em', textTransform: 'uppercase', color: 'rgba(212,184,150,0.35)', fontWeight: 400 }}>{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const status = product.is_active ? STATUS.active : STATUS.inactive
                return (
                  <tr key={product.id} style={{ borderBottom: '1px solid rgba(201,168,76,0.04)' }}>
                    <td style={{ padding: '12px 14px', color: '#F5EFE0', fontFamily: 'Jost, sans-serif', fontSize: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '42px', height: '42px', borderRadius: '12px', overflow: 'hidden', background: 'rgba(201,168,76,0.08)', flexShrink: 0 }}>
                          {product.image_url ? <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{product.name}</div>
                          <div style={{ fontSize: '10px', color: 'rgba(212,184,150,0.35)' }}>{product.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px', color: 'rgba(245,239,224,0.65)', fontFamily: 'Jost, sans-serif', fontSize: '12px' }}>
                      {product.categories?.name || '—'}
                    </td>
                    <td style={{ padding: '12px 14px', color: '#C9A84C', fontFamily: "'Cormorant Garamond', serif", fontSize: '16px' }}>
                      ₹{Number(product.price || 0).toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <button onClick={() => toggleActive(product)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', border: 'none', background: 'none', color: status.color, fontFamily: 'Jost, sans-serif', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.25em', cursor: 'pointer' }}>
                        {product.is_active ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        {product.is_active ? 'Active' : 'Off'}
                      </button>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button onClick={() => navigate(`/admin/products/edit/${product.id}`)} style={{ border: 'none', background: 'none', color: 'rgba(212,184,150,0.35)', cursor: 'pointer' }}><Pencil size={13} /></button>
                        <button onClick={() => setConfirmDelete(product)} style={{ border: 'none', background: 'none', color: 'rgba(212,184,150,0.35)', cursor: 'pointer' }}><Trash2 size={13} /></button>
                        {product.featured ? <Star size={13} color="#C9A84C" /> : null}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {confirmDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: '#1A0E08', border: '1px solid rgba(248,113,113,0.2)', padding: '26px', maxWidth: '360px', width: '100%' }}>
            <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '18px', color: '#F5EFE0', fontWeight: 300, marginBottom: '8px' }}>Delete Product?</h3>
            <p style={{ fontFamily: 'Jost, sans-serif', fontSize: '11px', color: 'rgba(212,184,150,0.4)', marginBottom: '20px' }}>{confirmDelete.name} will be removed permanently.</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setConfirmDelete(null)} style={{ flex: 1, padding: '10px', border: '1px solid rgba(201,168,76,0.1)', background: 'transparent', color: 'rgba(212,184,150,0.4)', fontFamily: 'Jost, sans-serif', fontSize: '10px', textTransform: 'uppercase', cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => handleDelete(confirmDelete.id)} style={{ flex: 1, padding: '10px', border: '1px solid rgba(248,113,113,0.2)', background: 'rgba(248,113,113,0.07)', color: '#f87171', fontFamily: 'Jost, sans-serif', fontSize: '10px', textTransform: 'uppercase', cursor: 'pointer' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
