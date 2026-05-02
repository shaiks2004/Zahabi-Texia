import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'

export default function AdminLogin() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    const authEmail = data?.user?.email || email
    const { data: adminRecord, error: adminError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', authEmail)
      .maybeSingle()

    if (adminError || !adminRecord) {
      await supabase.auth.signOut()
      setError('This email is not authorized for admin access.')
      setLoading(false)
      return
    }

    // on success, AdminApp auth listener renders the admin shell
  }

  const inputStyle = {
    width: '100%', padding: '12px 16px',
    background: '#0D0805',
    border: '1px solid rgba(201,168,76,0.12)',
    color: '#F5EFE0',
    fontFamily: 'Jost, sans-serif',
    fontSize: '13px',
    outline: 'none',
    transition: 'border-color 0.3s',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0A0603', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}>
      {/* Background woven texture */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.08,
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23C9A84C' fill-opacity='0.4'%3E%3Crect x='0' y='0' width='12' height='12'/%3E%3Crect x='12' y='12' width='12' height='12'/%3E%3C/g%3E%3C/svg%3E")`
      }} />

      {/* Floating gold rings */}
      {[{ size: 400, top: '-15%', left: '-8%' }, { size: 260, bottom: '-8%', right: '-4%' }].map((s, i) => (
        <motion.div key={i} style={{
          position: 'absolute', width: s.size, height: s.size, borderRadius: '50%',
          border: '1px solid rgba(201,168,76,0.06)', ...s
        }}
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear', delay: i * 5 }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: '420px' }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <motion.div
            initial={{ rotate: -45, opacity: 0 }}
            animate={{ rotate: 45, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            style={{
              display: 'inline-flex', width: '52px', height: '52px',
              border: '1px solid rgba(201,168,76,0.4)',
              background: 'rgba(201,168,76,0.04)',
              alignItems: 'center', justifyContent: 'center',
              marginBottom: '16px',
            }}
          >
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '22px', color: '#C9A84C', transform: 'rotate(-45deg)', display: 'block' }}>ز</span>
          </motion.div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '24px', fontWeight: 300, letterSpacing: '0.15em', color: '#F5EFE0' }}>
            Zahabi <span style={{ color: '#C9A84C' }}>Texia</span>
          </div>
          <div style={{ fontFamily: 'Jost, sans-serif', fontSize: '9px', letterSpacing: '0.45em', color: 'rgba(201,168,76,0.4)', textTransform: 'uppercase', marginTop: '4px' }}>
            Admin Portal
          </div>
        </div>

        {/* Card */}
        <div style={{ background: '#1A0E08', border: '1px solid rgba(201,168,76,0.1)', padding: '32px' }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '20px', color: '#F5EFE0', fontWeight: 300, marginBottom: '4px' }}>
            Administrator Sign In
          </h2>
          <p style={{ fontFamily: 'Jost, sans-serif', fontSize: '11px', color: 'rgba(212,184,150,0.4)', marginBottom: '24px' }}>
            Access restricted to authorized administrators only
          </p>

          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', gap: '10px', padding: '12px', marginBottom: '20px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <span style={{ color: '#f87171', fontSize: '12px' }}>⚠</span>
              <p style={{ fontFamily: 'Jost, sans-serif', fontSize: '11px', color: '#f87171' }}>{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontFamily: 'Jost, sans-serif', fontSize: '9px', letterSpacing: '0.4em', textTransform: 'uppercase', color: 'rgba(201,168,76,0.6)', marginBottom: '6px' }}>
                Email Address
              </label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="admin@zahabitexia.com" style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'rgba(201,168,76,0.4)'}
                onBlur={e => e.target.style.borderColor = 'rgba(201,168,76,0.12)'}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontFamily: 'Jost, sans-serif', fontSize: '9px', letterSpacing: '0.4em', textTransform: 'uppercase', color: 'rgba(201,168,76,0.6)', marginBottom: '6px' }}>
                Password
              </label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                placeholder="••••••••" style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'rgba(201,168,76,0.4)'}
                onBlur={e => e.target.style.borderColor = 'rgba(201,168,76,0.12)'}
              />
            </div>
            <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.98 }}
              style={{
                marginTop: '8px', padding: '14px',
                background: loading ? 'rgba(201,168,76,0.5)' : '#C9A84C',
                color: '#2C1810',
                fontFamily: 'Jost, sans-serif', fontSize: '11px',
                letterSpacing: '0.3em', textTransform: 'uppercase', fontWeight: 600,
                border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                transition: 'background 0.3s',
              }}
              onMouseEnter={e => { if (!loading) e.target.style.background = '#E2C47A' }}
              onMouseLeave={e => { if (!loading) e.target.style.background = '#C9A84C' }}
            >
              {loading ? (
                <><span style={{ display: 'block', width: '14px', height: '14px', border: '2px solid #2C1810', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />Signing In...</>
              ) : 'Sign In →'}
            </motion.button>
          </form>
        </div>

        <p style={{ textAlign: 'center', fontFamily: 'Jost, sans-serif', fontSize: '10px', color: 'rgba(212,184,150,0.25)', marginTop: '24px' }}>
          Zahabi Texia Admin · Secure Access
        </p>
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}