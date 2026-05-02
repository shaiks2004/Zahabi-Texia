import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Check, ToggleLeft, ToggleRight } from 'lucide-react'
import { getCategories, getSubcategories, upsertSubcategory, deleteSubcategory } from '../../lib/adminApi'

const slug = s => s.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'')
const I = {
  input: { width:'100%', padding:'10px 14px', background:'#0D0805', border:'1px solid rgba(201,168,76,0.1)', color:'#F5EFE0', fontFamily:'Jost, sans-serif', fontSize:'13px', outline:'none', transition:'border-color 0.25s' },
  label: { display:'block', fontFamily:'Jost, sans-serif', fontSize:'9px', letterSpacing:'0.4em', textTransform:'uppercase', color:'rgba(201,168,76,0.55)', marginBottom:'6px' },
}

export default function ManageSubcategories() {
  const [cats,   setCats]   = useState([])
  const [rows,   setRows]   = useState([])
  const [catFil, setCatFil] = useState('')
  const [load,   setLoad]   = useState(true)
  const [open,   setOpen]   = useState(false)
  const [form,   setForm]   = useState({ name:'', slug:'', category_id:'', sort_order:0, is_active:true })
  const [saving, setSaving] = useState(false)
  const [delId,  setDelId]  = useState(null)
  const [toast,  setToast]  = useState(null)
  const [err,    setErr]    = useState('')

  const loadAll = async () => {
    setLoad(true)
    const [c, s] = await Promise.all([getCategories(), getSubcategories(catFil || null)])
    setCats(c.data || []); setRows(s.data || [])
    setLoad(false)
  }

  useEffect(() => { loadAll() }, [catFil])

  const flash = msg => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const openAdd = () => {
    setForm({ name:'', slug:'', category_id: catFil || (cats[0]?.id || ''), sort_order:0, is_active:true })
    setErr(''); setOpen(true)
  }
  const openEdit = r => { setForm({ ...r }); setErr(''); setOpen(true) }

  const save = async () => {
    if (!form.name.trim())     return setErr('Name is required')
    if (!form.category_id)     return setErr('Please select a category')
    setSaving(true); setErr('')
    const { error:e } = await upsertSubcategory({ ...form, slug: form.slug || slug(form.name) })
    if (e) { setErr(e.message); setSaving(false); return }
    setOpen(false); flash('Subcategory saved'); loadAll(); setSaving(false)
  }

  const del = async id => { await deleteSubcategory(id); setDelId(null); flash('Subcategory deleted'); loadAll() }

  const toggle = async r => { await upsertSubcategory({ ...r, is_active:!r.is_active }); loadAll() }

  const S = {
    th: { padding:'10px 14px', textAlign:'left', fontFamily:'Jost,sans-serif', fontSize:'9px', letterSpacing:'0.35em', textTransform:'uppercase', color:'rgba(212,184,150,0.35)', fontWeight:400, borderBottom:'1px solid rgba(201,168,76,0.07)' },
    td: { padding:'11px 14px', fontFamily:'Jost,sans-serif', fontSize:'12px', color:'rgba(245,239,224,0.7)', borderBottom:'1px solid rgba(201,168,76,0.04)' },
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'18px' }}>
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', flexWrap:'wrap', gap:'10px' }}>
        <div>
          <h1 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'26px', color:'#F5EFE0', fontWeight:300 }}>Subcategories</h1>
          <p style={{ fontFamily:'Jost,sans-serif', fontSize:'11px', color:'rgba(212,184,150,0.35)', marginTop:'3px' }}>{rows.length} subcategories</p>
        </div>
        <div style={{ display:'flex', gap:'10px', alignItems:'center' }}>
          <select value={catFil} onChange={e=>setCatFil(e.target.value)}
            style={{ padding:'9px 14px', background:'#1A0E08', border:'1px solid rgba(201,168,76,0.12)', color:'rgba(212,184,150,0.6)', fontFamily:'Jost,sans-serif', fontSize:'11px', outline:'none', cursor:'pointer' }}>
            <option value=''>All Categories</option>
            {cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button onClick={openAdd}
            style={{ padding:'9px 16px', background:'#C9A84C', color:'#2C1810', fontFamily:'Jost,sans-serif', fontSize:'10px', letterSpacing:'0.25em', textTransform:'uppercase', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:'6px' }}>
            <Plus size={13}/> Add Subcategory
          </button>
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
            style={{ display:'flex', alignItems:'center', gap:'10px', padding:'12px 16px', background:'rgba(74,222,128,0.07)', border:'1px solid rgba(74,222,128,0.2)', fontFamily:'Jost,sans-serif', fontSize:'11px', color:'#4ade80' }}>
            <Check size={13}/> {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ background:'#1A0E08', border:'1px solid rgba(201,168,76,0.08)', overflow:'hidden' }}>
        {load ? (
          <div style={{ padding:'60px', display:'flex', justifyContent:'center' }}>
            <div style={{ width:'24px', height:'24px', border:'2px solid #C9A84C', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 1s linear infinite' }}/>
          </div>
        ) : rows.length === 0 ? (
          <div style={{ padding:'60px', textAlign:'center' }}>
            <p style={{ fontFamily:'Jost,sans-serif', fontSize:'12px', color:'rgba(212,184,150,0.3)', marginBottom:'12px' }}>No subcategories found</p>
            <button onClick={openAdd} style={{ fontFamily:'Jost,sans-serif', fontSize:'11px', color:'#C9A84C', background:'none', border:'none', cursor:'pointer' }}>+ Add first subcategory</button>
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead><tr>{['Name','Slug','Category','Order','Status','Actions'].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}
                  onMouseEnter={e=>e.currentTarget.style.background='rgba(201,168,76,0.025)'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <td style={{...S.td, fontWeight:500, color:'rgba(245,239,224,0.85)'}}>{r.name}</td>
                  <td style={{...S.td, fontFamily:'monospace', fontSize:'10px', color:'rgba(212,184,150,0.35)'}}>{r.slug}</td>
                  <td style={{...S.td, color:'rgba(201,168,76,0.55)'}}>{r.categories?.name||'—'}</td>
                  <td style={{...S.td, color:'rgba(212,184,150,0.4)'}}>{r.sort_order}</td>
                  <td style={S.td}>
                    <button onClick={()=>toggle(r)} style={{ display:'flex', alignItems:'center', gap:'5px', background:'none', border:'none', cursor:'pointer', color:r.is_active?'#4ade80':'rgba(212,184,150,0.3)', fontFamily:'Jost,sans-serif', fontSize:'10px' }}>
                      {r.is_active ? <ToggleRight size={15}/> : <ToggleLeft size={15}/>}
                      {r.is_active ? 'Active':'Off'}
                    </button>
                  </td>
                  <td style={S.td}>
                    <div style={{ display:'flex', gap:'4px' }}>
                      <button onClick={()=>openEdit(r)} style={{ padding:'6px', background:'none', border:'none', cursor:'pointer', color:'rgba(212,184,150,0.3)' }}
                        onMouseEnter={e=>e.currentTarget.style.color='#C9A84C'} onMouseLeave={e=>e.currentTarget.style.color='rgba(212,184,150,0.3)'}><Pencil size={13}/></button>
                      <button onClick={()=>setDelId(r.id)} style={{ padding:'6px', background:'none', border:'none', cursor:'pointer', color:'rgba(212,184,150,0.3)' }}
                        onMouseEnter={e=>e.currentTarget.style.color='#f87171'} onMouseLeave={e=>e.currentTarget.style.color='rgba(212,184,150,0.3)'}><Trash2 size={13}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', zIndex:50, display:'flex', alignItems:'center', justifyContent:'center', padding:'16px' }}
            onClick={e=>e.target===e.currentTarget&&setOpen(false)}>
            <motion.div initial={{opacity:0,scale:0.95,y:16}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0}}
              style={{ background:'#1A0E08', border:'1px solid rgba(201,168,76,0.15)', width:'100%', maxWidth:'420px', padding:'28px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'22px' }}>
                <h2 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'20px', color:'#F5EFE0', fontWeight:300 }}>{form.id?'Edit':'New'} Subcategory</h2>
                <button onClick={()=>setOpen(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(212,184,150,0.3)' }}><X size={16}/></button>
              </div>

              {err && <div style={{ padding:'10px 14px', background:'rgba(248,113,113,0.07)', border:'1px solid rgba(248,113,113,0.2)', fontFamily:'Jost,sans-serif', fontSize:'11px', color:'#f87171', marginBottom:'16px' }}>{err}</div>}

              <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
                <div>
                  <label style={I.label}>Parent Category *</label>
                  <select value={form.category_id} onChange={e=>setForm(f=>({...f,category_id:e.target.value}))}
                    style={{...I.input, cursor:'pointer'}}>
                    <option value=''>Select category</option>
                    {cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={I.label}>Name *</label>
                  <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value,slug:f.id?f.slug:slug(e.target.value)}))}
                    placeholder="e.g. Dupattas" style={I.input}
                    onFocus={e=>e.target.style.borderColor='rgba(201,168,76,0.4)'} onBlur={e=>e.target.style.borderColor='rgba(201,168,76,0.1)'}/>
                </div>
                <div>
                  <label style={I.label}>Slug</label>
                  <input value={form.slug} onChange={e=>setForm(f=>({...f,slug:e.target.value}))}
                    placeholder="dupattas" style={{...I.input,fontFamily:'monospace',fontSize:'11px',color:'rgba(245,239,224,0.6)'}}
                    onFocus={e=>e.target.style.borderColor='rgba(201,168,76,0.4)'} onBlur={e=>e.target.style.borderColor='rgba(201,168,76,0.1)'}/>
                </div>
                <div>
                  <label style={I.label}>Sort Order</label>
                  <input type="number" value={form.sort_order} onChange={e=>setForm(f=>({...f,sort_order:Number(e.target.value)}))}
                    style={I.input} onFocus={e=>e.target.style.borderColor='rgba(201,168,76,0.4)'} onBlur={e=>e.target.style.borderColor='rgba(201,168,76,0.1)'}/>
                </div>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <label style={{...I.label,margin:0}}>Active</label>
                  <button onClick={()=>setForm(f=>({...f,is_active:!f.is_active}))} style={{ background:'none', border:'none', cursor:'pointer', color:form.is_active?'#4ade80':'rgba(212,184,150,0.3)', display:'flex', alignItems:'center' }}>
                    {form.is_active ? <ToggleRight size={20}/> : <ToggleLeft size={20}/>}
                  </button>
                </div>
              </div>

              <div style={{ display:'flex', gap:'10px', marginTop:'22px' }}>
                <button onClick={()=>setOpen(false)} style={{ flex:1, padding:'11px', border:'1px solid rgba(201,168,76,0.1)', background:'transparent', color:'rgba(212,184,150,0.4)', fontFamily:'Jost,sans-serif', fontSize:'10px', textTransform:'uppercase', cursor:'pointer' }}>Cancel</button>
                <button onClick={save} disabled={saving} style={{ flex:1, padding:'11px', background:'#C9A84C', color:'#2C1810', fontFamily:'Jost,sans-serif', fontSize:'10px', textTransform:'uppercase', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'6px', opacity:saving?0.6:1 }}>
                  {saving ? <><span style={{width:'12px',height:'12px',border:'2px solid #2C1810',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 1s linear infinite'}}/> Saving...</> : 'Save'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {delId && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', zIndex:50, display:'flex', alignItems:'center', justifyContent:'center', padding:'16px' }}>
            <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} exit={{opacity:0}}
              style={{ background:'#1A0E08', border:'1px solid rgba(248,113,113,0.2)', padding:'26px', maxWidth:'340px', width:'100%' }}>
              <h3 style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:'18px', color:'#F5EFE0', fontWeight:300, marginBottom:'8px' }}>Delete Subcategory?</h3>
              <p style={{ fontFamily:'Jost,sans-serif', fontSize:'11px', color:'rgba(212,184,150,0.4)', marginBottom:'20px' }}>Products under this subcategory will become unassigned.</p>
              <div style={{ display:'flex', gap:'10px' }}>
                <button onClick={()=>setDelId(null)} style={{ flex:1, padding:'10px', border:'1px solid rgba(201,168,76,0.1)', background:'transparent', color:'rgba(212,184,150,0.4)', fontFamily:'Jost,sans-serif', fontSize:'10px', textTransform:'uppercase', cursor:'pointer' }}>Cancel</button>
                <button onClick={()=>del(delId)} style={{ flex:1, padding:'10px', border:'1px solid rgba(248,113,113,0.2)', background:'rgba(248,113,113,0.07)', color:'#f87171', fontFamily:'Jost,sans-serif', fontSize:'10px', textTransform:'uppercase', cursor:'pointer' }}>Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}