import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { getCategories, getProductById, getSubcategories, upsertProduct, uploadProductImage } from '../../lib/adminApi'

const emptyProduct = {
  name: '',
  slug: '',
  description: '',
  price: '',
  image_url: '',
  category_id: '',
  subcategory_id: '',
  sort_order: 0,
  featured: false,
  is_active: true,
}

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')

const fieldStyle = {
  width: '100%',
  padding: '10px 14px',
  background: '#0D0805',
  border: '1px solid rgba(201,168,76,0.1)',
  color: '#F5EFE0',
  fontFamily: 'Jost, sans-serif',
  fontSize: '13px',
  outline: 'none',
}

const labelStyle = {
  display: 'block',
  fontFamily: 'Jost, sans-serif',
  fontSize: '9px',
  letterSpacing: '0.4em',
  textTransform: 'uppercase',
  color: 'rgba(201,168,76,0.55)',
  marginBottom: '6px',
}

export default function ProductForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [form, setForm] = useState(emptyProduct)
  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [imageFile, setImageFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const load = async () => {
      setLoading(true)
      const [{ data: catData }, productRes] = await Promise.all([
        getCategories(),
        isEdit ? getProductById(id) : Promise.resolve({ data: null }),
      ])

      if (!active) return

      const nextCategories = catData || []
      setCategories(nextCategories)

      if (productRes?.data) {
        setForm({
          ...emptyProduct,
          ...productRes.data,
          price: productRes.data.price ?? '',
        })
      } else if (!isEdit && nextCategories[0]?.id) {
        setForm((current) => ({ ...current, category_id: nextCategories[0].id }))
      }

      setLoading(false)
    }

    load()
    return () => {
      active = false
    }
  }, [id, isEdit])

  useEffect(() => {
    if (!form.category_id) {
      setSubcategories([])
      return
    }

    getSubcategories(form.category_id).then(({ data }) => {
      setSubcategories(data || [])
    })
  }, [form.category_id])

  const subcategoryOptions = useMemo(() => subcategories || [], [subcategories])

  const updateField = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
      ...(key === 'name' && !current.id ? { slug: slugify(value) } : {}),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')

    if (!form.name.trim()) {
      setError('Product name is required')
      setSaving(false)
      return
    }

    if (!form.category_id) {
      setError('Please select a category')
      setSaving(false)
      return
    }

    const payload = {
      ...form,
      slug: form.slug?.trim() || slugify(form.name),
      price: Number(form.price || 0),
      sort_order: Number(form.sort_order || 0),
    }

    if (imageFile) {
      const { url, error: imageError } = await uploadProductImage(imageFile, payload.id)
      if (imageError) {
        setError(imageError.message)
        setSaving(false)
        return
      }
      payload.image_url = url
    }

    const { error: saveError } = await upsertProduct(payload)
    if (saveError) {
      setError(saveError.message)
      setSaving(false)
      return
    }

    navigate('/admin/products')
  }

  if (loading) {
    return (
      <div style={{ padding: '40px', color: 'rgba(212,184,150,0.35)', fontFamily: 'Jost, sans-serif' }}>
        Loading product...
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '26px', color: '#F5EFE0', fontWeight: 300 }}>
          {isEdit ? 'Edit Product' : 'New Product'}
        </h1>
        <p style={{ fontFamily: 'Jost, sans-serif', fontSize: '11px', color: 'rgba(212,184,150,0.35)', marginTop: '3px' }}>
          Create and manage artisan products from here.
        </p>
      </div>

      {error && (
        <div style={{ padding: '12px 14px', background: 'rgba(248,113,113,0.07)', border: '1px solid rgba(248,113,113,0.2)', fontFamily: 'Jost, sans-serif', fontSize: '11px', color: '#f87171' }}>
          {error}
        </div>
      )}

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'grid', gap: '16px', background: '#1A0E08', border: '1px solid rgba(201,168,76,0.08)', padding: '24px' }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Name *</label>
            <input style={fieldStyle} value={form.name} onChange={(e) => updateField('name', e.target.value)} placeholder="Handloom Saree" />
          </div>
          <div>
            <label style={labelStyle}>Price *</label>
            <input style={fieldStyle} type="number" min="0" step="0.01" value={form.price} onChange={(e) => updateField('price', e.target.value)} placeholder="1299" />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Slug</label>
          <input style={{ ...fieldStyle, fontFamily: 'monospace', fontSize: '11px' }} value={form.slug} onChange={(e) => updateField('slug', e.target.value)} placeholder="handloom-saree" />
        </div>

        <div>
          <label style={labelStyle}>Description</label>
          <textarea style={{ ...fieldStyle, minHeight: '120px', resize: 'vertical' }} value={form.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Brief artisan story or product details" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Category *</label>
            <select style={fieldStyle} value={form.category_id} onChange={(e) => updateField('category_id', e.target.value)}>
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Subcategory</label>
            <select style={fieldStyle} value={form.subcategory_id || ''} onChange={(e) => updateField('subcategory_id', e.target.value)}>
              <option value="">Select subcategory</option>
              {subcategoryOptions.map((subcategory) => (
                <option key={subcategory.id} value={subcategory.id}>{subcategory.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label style={labelStyle}>Image URL</label>
          <input style={fieldStyle} value={form.image_url} onChange={(e) => updateField('image_url', e.target.value)} placeholder="https://..." />
        </div>

        <div>
          <label style={labelStyle}>Upload Image</label>
          <input
            type="file"
            accept="image/*"
            style={fieldStyle}
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Sort Order</label>
            <input style={fieldStyle} type="number" value={form.sort_order} onChange={(e) => updateField('sort_order', e.target.value)} />
          </div>
          <label style={{ ...labelStyle, marginBottom: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input type="checkbox" checked={form.featured} onChange={(e) => updateField('featured', e.target.checked)} />
            Featured
          </label>
          <label style={{ ...labelStyle, marginBottom: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input type="checkbox" checked={form.is_active} onChange={(e) => updateField('is_active', e.target.checked)} />
            Active
          </label>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => navigate('/admin/products')} style={{ padding: '11px 16px', border: '1px solid rgba(201,168,76,0.12)', background: 'transparent', color: 'rgba(212,184,150,0.4)', fontFamily: 'Jost, sans-serif', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.25em' }}>
            Cancel
          </button>
          <button type="submit" disabled={saving} style={{ padding: '11px 16px', border: 'none', background: '#C9A84C', color: '#2C1810', fontFamily: 'Jost, sans-serif', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.25em', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </motion.form>
    </div>
  )
}
