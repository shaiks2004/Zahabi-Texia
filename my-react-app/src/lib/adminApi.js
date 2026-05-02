    import { supabase } from './supabase'

// ── ANALYTICS ────────────────────────────────────────────────────────────────

export const getStats = async () => {
  const [prodRes, catRes, subRes, orderRes] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase.from('categories').select('*', { count: 'exact', head: true }),
    supabase.from('subcategories').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('total'),
  ])
  const revenue = orderRes.data?.reduce((s, o) => s + Number(o.total), 0) || 0
  return {
    products:      prodRes.count  || 0,
    categories:    catRes.count   || 0,
    subcategories: subRes.count   || 0,
    orders:        orderRes.data?.length || 0,
    revenue,
  }
}

export const getRevenueByDay = async (days = 7) => {
  const from = new Date()
  from.setDate(from.getDate() - days)
  const { data } = await supabase
    .from('orders')
    .select('total, created_at')
    .gte('created_at', from.toISOString())
    .order('created_at')

  // Build a full date range with zeros
  const grouped = {}
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    grouped[d.toISOString().slice(0, 10)] = 0
  }
  data?.forEach(o => {
    const key = o.created_at.slice(0, 10)
    if (key in grouped) grouped[key] += Number(o.total)
  })
  return Object.entries(grouped).map(([date, revenue]) => ({
    date: new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    revenue,
  }))
}

export const getProductsByCategory = async () => {
  const { data } = await supabase
    .from('products')
    .select('category_id, categories(name)')
  const counts = {}
  data?.forEach(p => {
    const name = p.categories?.name
    if (name) counts[name] = (counts[name] || 0) + 1
  })
  return Object.entries(counts).map(([name, count]) => ({ name, count }))
}

export const getRecentOrders = async (limit = 5) => {
  const { data } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  return data || []
}

// ── CATEGORIES ────────────────────────────────────────────────────────────────

export const getCategories = async () => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order')
  return { data, error }
}

export const upsertCategory = async (category) => {
  const { data, error } = await supabase
    .from('categories')
    .upsert({ ...category, updated_at: new Date().toISOString() })
    .select()
    .single()
  return { data, error }
}

export const deleteCategory = async (id) => {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  return { error }
}

// ── SUBCATEGORIES ─────────────────────────────────────────────────────────────

export const getSubcategories = async (categoryId = null) => {
  let query = supabase
    .from('subcategories')
    .select('*, categories(name)')
    .order('sort_order')
  if (categoryId) query = query.eq('category_id', categoryId)
  const { data, error } = await query
  return { data, error }
}

export const upsertSubcategory = async (sub) => {
  const { data, error } = await supabase
    .from('subcategories')
    .upsert(sub)
    .select()
    .single()
  return { data, error }
}

export const deleteSubcategory = async (id) => {
  const { error } = await supabase.from('subcategories').delete().eq('id', id)
  return { error }
}

// ── PRODUCTS ──────────────────────────────────────────────────────────────────

export const getProducts = async ({ search = '', category_id = '' } = {}) => {
  let query = supabase
    .from('products')
    .select('*, categories(name), subcategories(name)')
    .order('created_at', { ascending: false })
  if (category_id) query = query.eq('category_id', category_id)
  if (search)      query = query.ilike('name', `%${search}%`)
  const { data, error } = await query
  return { data, error }
}

export const getProductById = async (id) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single()
  return { data, error }
}

export const upsertProduct = async (product) => {
  const { data, error } = await supabase
    .from('products')
    .upsert({ ...product, updated_at: new Date().toISOString() })
    .select()
    .single()
  return { data, error }
}

export const deleteProduct = async (id) => {
  const { error } = await supabase.from('products').delete().eq('id', id)
  return { error }
}

// ── IMAGE UPLOAD ──────────────────────────────────────────────────────────────

export const uploadProductImage = async (file, productId) => {
  const ext  = file.name.split('.').pop()
  const path = `products/${productId || `new-${Date.now()}`}.${ext}`
  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(path, file, { upsert: true })
  if (uploadError) return { error: uploadError }
  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return { url: data.publicUrl }
}