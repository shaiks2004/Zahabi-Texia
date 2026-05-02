import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Check, ToggleLeft, ToggleRight } from 'lucide-react'
import { getCategories, upsertCategory, deleteCategory } from '../../lib/adminApi'

const ICONS = ['◈','◉','⬡','❋','◆','⊞','✦','⊕','◇','⊗','✿','◐']
const slug = s => s.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'')

const empty = { name:'', subtitle:'', icon:'◈', slug:'', sort_order:0, is_active:true }

const I = { // inline style helpers
  input: { width:'100%', padding:'10px 14px', background:'#0D0805', border:'1px solid rgba(201,168,76,0.1)', color:'#F5EFE0', fontFamily:'Jost, sans-serif', fontSize:'13px', outline:'none', transition:'border-color 0.25s' },
  label: { display:'block', fontFamily:'Jost, sans-serif', fontSize:'9px', letterSpacing:'0.4em', textTransform:'uppercase', color:'rgba(201,168,76,0.55)', marginBottom:'6px' },
}

export default function ManageCategories() {
  const [rows,    setRows]    = useState([])
  const [loading, setLoading] = useState(true)
  const [open,    setOpen]    = useState(false)
  const [form,    setForm]    = useState(empty)
  const [saving,  setSaving]  = useState(false)
  const [delId,   setDelId]   = useState(null)
  const [toast,   setToast]   = useState(null)
  const [err,     setErr]     = useState('')

  const load = async () => {
    setLoading(true)
    const { data } = await getCategories()
    setRows(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const flash = msg => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const openAdd  = ()    => { setForm(empty); setErr(''); setOpen(true) }
  const openEdit = row   => { setForm({ ...row }); setErr(''); setOpen(true) }
  const setName  = name  => setForm(f => ({ ...f, name, slug: f.id ? f.slug : slug(name) }))

  const save = async () => {
    if (!form.name.trim()) return setErr('Name is required')
    if (!form.slug.trim()) return setErr('Slug is required')
    setSaving(true); setErr('')
    const { error: e } = await upsertCategory(form)
    if (e) { setErr(e.message); setSaving(false); return }
    setOpen(false); flash('Category saved'); load(); setSaving(false)
  }

  const del = async id => {
    await deleteCategory(id); setDelId(null); flash('Category deleted'); load()
  }

  const toggle = async row => {
    await upsertCategory({ ...row, is_active: !row.is_active }); load()
  }

  const S = {
    page:  { display:'flex', flexDirection:'column', gap:'18px' },
    card:  { background:'#1A0E08', border:'1px solid rgba(201,168,76,0.08)', overflow:'hidden' },
    th:    { padding:'10px 14px', textAlign:'left', fontFamily:'Jost,sans-serif', fontSize:'9px', letterSpacing:'0.35em', textTransform:'uppercase', color:'rgba(212,184,150,0.35)', fontWeight:400, borderBottom:'1px solid rgba(201,168,76,0.07)' },
    td:    { padding:'11px 14px', fontFamily:'Jost,sans-serif', fontSize:'12px', color:'rgba(245,239,224,0.7)', borderBottom:'1px solid rgba(201,168,76,0.04)' },
    btn:   (bg, fg) => ({ padding:'10px 18px', background:bg, color:fg, fontFamily:'Jost,sans-serif', fontSize:'10px', letterSpacing:'0.25em', textTransform:'uppercase', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:'6px', transition:'opacity 0.2s' }),
    modal: { position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', zIndex:50, display:'flex', alignItems:'center', justifyContent:'center', padding:'16px' },
    mcard: { background:'#1A0E08', border:'1px solid rgba(201,168,76,0.15)', width:'100%', maxWidth:'440px', padding:'28px' },
  }

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:'10px' }}>
        <div>
          <h1 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'26px', color:'#F5EFE0', fontWeight:300 }}>Categories</h1>
          <p style={{ fontFamily:'Jost,sans-serif', fontSize:'11px', color:'rgba(212,184,150,0.35)', marginTop:'3px' }}>{rows.length} categories</p>
        </div>
        <button style={S.btn('#C9A84C','#2C1810')} onClick={openAdd}
          onMouseEnter={e=>e.currentTarget.style.opacity='0.85'} onMouseLeave={e=>e.currentTarget.style.opacity='1'}>
          <Plus size={13}/> Add Category
        </button>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
            style={{ display:'flex', alignItems:'center', gap:'10px', padding:'12px 16px', background:'rgba(74,222,128,0.07)', border:'1px solid rgba(74,222,128,0.2)', fontFamily:'Jost,sans-serif', fontSize:'11px', color:'#4ade80' }}>
            <Check size={13}/> {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div style={S.card}>
        {loading ? (
          <div style={{ padding:'60px', display:'flex', justifyContent:'center' }}>
            <div style={{ width:'24px', height:'24px', border:'2px solid #C9A84C', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 1s linear infinite' }}/>
          </div>
        ) : rows.length === 0 ? (
          <div style={{ padding:'60px', textAlign:'center' }}>
            <div style={{ fontSize:'36px', marginBottom:'12px' }}>◈</div>
            <p style={{ fontFamily:'Jost,sans-serif', fontSize:'12px', color:'rgba(212,184,150,0.3)', marginBottom:'12px' }}>No categories yet</p>
            <button onClick={openAdd} style={{ fontFamily:'Jost,sans-serif', fontSize:'11px', color:'#C9A84C', background:'none', border:'none', cursor:'pointer' }}>+ Add first category</button>
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>{['Icon','Name','Slug','Subtitle','Order','Status','Actions'].map(h=><th key={h} style={S.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} style={{ transition:'background 0.15s' }}
                  onMouseEnter={e=>e.currentTarget.style.background='rgba(201,168,76,0.03)'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <td style={{...S.td, fontSize:'20px', color:'rgba(201,168,76,0.7)'}}>{r.icon}</td>
                  <td style={{...S.td, fontWeight:500, color:'rgba(245,239,224,0.85)'}}>{r.name}</td>
                  <td style={{...S.td, fontFamily:'monospace', fontSize:'10px', color:'rgba(212,184,150,0.35)'}}>{r.slug}</td>
                  <td style={{...S.td, color:'rgba(212,184,150,0.4)'}}>{r.subtitle || '—'}</td>
                  <td style={{...S.td, color:'rgba(212,184,150,0.4)'}}>{r.sort_order}</td>
                  <td style={S.td}>
                    <button onClick={()=>toggle(r)} style={{ display:'flex', alignItems:'center', gap:'6px', background:'none', border:'none', cursor:'pointer', color: r.is_active ? '#4ade80' : 'rgba(212,184,150,0.3)', fontFamily:'Jost,sans-serif', fontSize:'10px' }}>
                      {r.is_active ? <ToggleRight size={16}/> : <ToggleLeft size={16}/>}
                      {r.is_active ? 'Active' : 'Off'}
                    </button>
                  </td>
                  <td style={S.td}>
                    <div style={{ display:'flex', gap:'4px' }}>
                      <button onClick={()=>openEdit(r)} style={{ padding:'6px', background:'none', border:'none', cursor:'pointer', color:'rgba(212,184,150,0.3)', transition:'color 0.2s' }}
                        onMouseEnter={e=>e.currentTarget.style.color='#C9A84C'} onMouseLeave={e=>e.currentTarget.style.color='rgba(212,184,150,0.3)'}><Pencil size={13}/></button>
                      <button onClick={()=>setDelId(r.id)} style={{ padding:'6px', background:'none', border:'none', cursor:'pointer', color:'rgba(212,184,150,0.3)', transition:'color 0.2s' }}
                        onMouseEnter={e=>e.currentTarget.style.color='#f87171'} onMouseLeave={e=>e.currentTarget.style.color='rgba(212,184,150,0.3)'}><Trash2 size={13}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} style={S.modal}
            onClick={e => e.target===e.currentTarget && setOpen(false)}>
            <motion.div initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:0.95}} style={S.mcard}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'22px' }}>
                <h2 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'20px', color:'#F5EFE0', fontWeight:300 }}>
                  {form.id ? 'Edit Category' : 'New Category'}
                </h2>
                <button onClick={()=>setOpen(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(212,184,150,0.35)', transition:'color 0.2s' }}
                  onMouseEnter={e=>e.currentTarget.style.color='#F5EFE0'} onMouseLeave={e=>e.currentTarget.style.color='rgba(212,184,150,0.35)'}>
                  <X size={16}/>
                </button>
              </div>

              {err && <div style={{ padding:'10px 14px', background:'rgba(248,113,113,0.07)', border:'1px solid rgba(248,113,113,0.2)', fontFamily:'Jost,sans-serif', fontSize:'11px', color:'#f87171', marginBottom:'16px' }}>{err}</div>}

              <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
                {/* Icon picker */}
                <div>
                  <label style={I.label}>Icon</label>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
                    {ICONS.map(ic => (
                      <button key={ic} onClick={()=>setForm(f=>({...f,icon:ic}))} style={{ width:'36px', height:'36px', fontSize:'18px', border:`1px solid ${form.icon===ic ? '#C9A84C' : 'rgba(201,168,76,0.1)'}`, background: form.icon===ic ? 'rgba(201,168,76,0.1)' : 'transparent', color: form.icon===ic ? '#C9A84C' : 'rgba(212,184,150,0.4)', cursor:'pointer', transition:'all 0.2s' }}>{ic}</button>
                    ))}
                  </div>
                </div>

                <div><label style={I.label}>Name *</label>
                  <input style={I.input} value={form.name} onChange={e=>setName(e.target.value)} placeholder="e.g. Block Print"
                    onFocus={e=>e.target.style.borderColor='rgba(201,168,76,0.4)'} onBlur={e=>e.target.style.borderColor='rgba(201,168,76,0.1)'}/></div>

                <div><label style={I.label}>Slug *</label>
                  <input style={{...I.input,fontFamily:'monospace',fontSize:'11px',color:'rgba(245,239,224,0.6)'}} value={form.slug} onChange={e=>setForm(f=>({...f,slug:e.target.value}))} placeholder="block-print"
                    onFocus={e=>e.target.style.borderColor='rgba(201,168,76,0.4)'} onBlur={e=>e.target.style.borderColor='rgba(201,168,76,0.1)'}/></div>

                <div><label style={I.label}>Subtitle</label>
                  <input style={I.input} value={form.subtitle} onChange={e=>setForm(f=>({...f,subtitle:e.target.value}))} placeholder="e.g. Hand-stamped Heritage"
                    onFocus={e=>e.target.style.borderColor='rgba(201,168,76,0.4)'} onBlur={e=>e.target.style.borderColor='rgba(201,168,76,0.1)'}/></div>

                <div><label style={I.label}>Sort Order</label>
                  <input type="number" style={I.input} value={form.sort_order} onChange={e=>setForm(f=>({...f,sort_order:Number(e.target.value)}))}
                    onFocus={e=>e.target.style.borderColor='rgba(201,168,76,0.4)'} onBlur={e=>e.target.style.borderColor='rgba(201,168,76,0.1)'}/></div>

                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <label style={{...I.label,margin:0}}>Active</label>
                  <button onClick={()=>setForm(f=>({...f,is_active:!f.is_active}))} style={{ display:'flex', alignItems:'center', gap:'6px', background:'none', border:'none', cursor:'pointer', color: form.is_active ? '#4ade80' : 'rgba(212,184,150,0.3)', fontFamily:'Jost,sans-serif', fontSize:'11px' }}>
                    {form.is_active ? <ToggleRight size={20}/> : <ToggleLeft size={20}/>}
                    {form.is_active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>

              <div style={{ display:'flex', gap:'10px', marginTop:'22px' }}>
                <button onClick={()=>setOpen(false)} style={{ flex:1, padding:'12px', border:'1px solid rgba(201,168,76,0.12)', background:'transparent', color:'rgba(212,184,150,0.4)', fontFamily:'Jost,sans-serif', fontSize:'10px', letterSpacing:'0.25em', textTransform:'uppercase', cursor:'pointer' }}>Cancel</button>
                <button onClick={save} disabled={saving} style={{ flex:1, padding:'12px', background:'#C9A84C', color:'#2C1810', fontFamily:'Jost,sans-serif', fontSize:'10px', letterSpacing:'0.25em', textTransform:'uppercase', border:'none', cursor:saving?'not-allowed':'pointer', opacity:saving?0.6:1, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px' }}>
                  {saving ? <><span style={{width:'12px',height:'12px',border:'2px solid #2C1810',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 1s linear infinite'}}/> Saving...</> : 'Save Category'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {delId && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} style={S.modal}>
            <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} exit={{opacity:0}}
              style={{ background:'#1A0E08', border:'1px solid rgba(248,113,113,0.2)', padding:'28px', maxWidth:'360px', width:'100%' }}>
              <h3 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'18px', color:'#F5EFE0', fontWeight:300, marginBottom:'8px' }}>Delete Category?</h3>
              <p style={{ fontFamily:'Jost,sans-serif', fontSize:'11px', color:'rgba(212,184,150,0.4)', marginBottom:'22px', lineHeight:1.6 }}>
                All subcategories will be deleted. Products will become uncategorised. This cannot be undone.
              </p>
              <div style={{ display:'flex', gap:'10px' }}>
                <button onClick={()=>setDelId(null)} style={{ flex:1, padding:'11px', border:'1px solid rgba(201,168,76,0.1)', background:'transparent', color:'rgba(212,184,150,0.4)', fontFamily:'Jost,sans-serif', fontSize:'10px', textTransform:'uppercase', cursor:'pointer' }}>Cancel</button>
                <button onClick={()=>del(delId)} style={{ flex:1, padding:'11px', border:'1px solid rgba(248,113,113,0.25)', background:'rgba(248,113,113,0.08)', color:'#f87171', fontFamily:'Jost,sans-serif', fontSize:'10px', textTransform:'uppercase', cursor:'pointer' }}>Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}