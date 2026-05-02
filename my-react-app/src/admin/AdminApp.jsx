import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { supabase }      from '../lib/supabase'
import { AdminContext }  from './AdminContext'
import AdminLogin        from './AdminLogin'
import AdminLayout       from './layout/AdminLayout'
import Overview          from './pages/Overview'
import ManageCategories  from './pages/ManageCategories'
import ManageSubcategories from './pages/ManageSubcategories'
import ManageProducts    from './pages/ManageProducts'
import ProductForm       from './pages/ProductForm'
import Orders            from './pages/Orders'

const Spinner = () => (
  <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0A0603' }}>
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 border-2 rounded-full animate-spin"
        style={{ borderColor: '#C9A84C', borderTopColor: 'transparent' }} />
      <span className="font-body text-xs tracking-[0.4em] uppercase" style={{ color: 'rgba(201,168,76,0.4)' }}>
        Authenticating
      </span>
    </div>
  </div>
)

export default function AdminApp() {
  const [adminUser, setAdminUser] = useState(null)
  const [loading,   setLoading]   = useState(true)

  const checkAdmin = async (user) => {
    if (!user) {
      setAdminUser(null)
      setLoading(false)
      return
    }

    const { data: emailRecord } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', user.email)
      .maybeSingle()

    const { data: userIdRecord } = emailRecord
      ? { data: null }
      : await supabase
        .from('admin_users')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

    const adminRecord = emailRecord || userIdRecord

    if (adminRecord) {
      setAdminUser({ ...user, adminData: adminRecord })
    } else {
      await supabase.auth.signOut()
      setAdminUser(null)
    }

    setLoading(false)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      checkAdmin(session?.user ?? null)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      checkAdmin(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
    setAdminUser(null)
  }

  if (loading)    return <Spinner />
  if (!adminUser) return <AdminLogin />

  return (
    <AdminContext.Provider value={{ adminUser, logout }}>
      <AdminLayout>
        <Routes>
          <Route index                  element={<Overview />} />
          <Route path="categories"      element={<ManageCategories />} />
          <Route path="subcategories"   element={<ManageSubcategories />} />
          <Route path="products"        element={<ManageProducts />} />
          <Route path="products/new"    element={<ProductForm />} />
          <Route path="products/edit/:id" element={<ProductForm />} />
          <Route path="orders"          element={<Orders />} />
          <Route path="*"               element={<Navigate to="/admin" replace />} />
        </Routes>
      </AdminLayout>
    </AdminContext.Provider>
  )
}