import { useEffect, useState } from 'react'
import api from '../api/axios'

const EMPTY = { nombre: '', codigoBarras: '', unidadMedida: 'UND', precio: '', costo: '', stock: '', stockMinimo: '0', descripcion: '', categoriaId: '' }

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1d27] border border-[#2a2d3a] rounded-2xl w-full max-w-lg shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2d3a]">
          <h2 className="text-white font-semibold">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export default function Productos() {
  const [productos, setProductos]   = useState([])
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading]       = useState(true)
  const [modal, setModal]           = useState(false)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(EMPTY)
  const [saving, setSaving]         = useState(false)
  const [search, setSearch]         = useState('')

  const load = async () => {
    setLoading(true)
    const [p, c] = await Promise.all([
      api.get('/productos?size=100'),
      api.get('/categorias')
    ])
    setProductos(p.data.data?.content || p.data.data || [])
    setCategorias(c.data.data?.content || c.data.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openNew  = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = p => { setEditing(p); setForm({ ...p, categoriaId: p.categoria?.id || '' }); setModal(true) }
  const close    = () => { setModal(false); setEditing(null) }

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, precio: parseFloat(form.precio), costo: parseFloat(form.costo || 0), stock: parseInt(form.stock || 0), stockMinimo: parseInt(form.stockMinimo || 0) }
      if (editing) await api.put(`/productos/${editing.id}`, payload)
      else         await api.post('/productos', payload)
      close(); load()
    } catch (err) {
      alert(err.response?.data?.message || 'Error al guardar')
    } finally { setSaving(false) }
  }

  const toggle = async p => {
    await api.put(`/productos/${p.id}`, { ...p, activo: !p.activo, categoriaId: p.categoria?.id })
    load()
  }

  const filtered = productos.filter(p =>
    p.nombre.toLowerCase().includes(search.toLowerCase()) ||
    (p.codigoBarras || '').includes(search)
  )

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Productos</h1>
          <p className="text-slate-500 text-sm">{productos.length} productos registrados</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo producto
        </button>
      </div>

      {/* Search */}
      <input className="input max-w-sm" placeholder="Buscar por nombre o código..."
        value={search} onChange={e => setSearch(e.target.value)} />

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2a2d3a]">
              {['Nombre','Código','Stock','Precio','Estado',''].map(h => (
                <th key={h} className="text-left text-xs text-slate-500 font-medium px-4 py-3 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center text-slate-600 py-12">Cargando...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center text-slate-600 py-12">Sin productos</td></tr>
            ) : filtered.map(p => (
              <tr key={p.id} className="border-b border-[#2a2d3a] hover:bg-[#2a2d3a]/30 transition-colors">
                <td className="px-4 py-3">
                  <p className="text-white font-medium">{p.nombre}</p>
                  <p className="text-slate-500 text-xs">{p.categoria?.nombre || '—'}</p>
                </td>
                <td className="px-4 py-3 text-slate-400 font-mono text-xs">{p.codigoBarras || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`font-semibold ${p.stock <= p.stockMinimo ? 'text-red-400' : 'text-emerald-400'}`}>
                    {p.stock}
                  </span>
                  <span className="text-slate-600 text-xs ml-1">{p.unidadMedida}</span>
                </td>
                <td className="px-4 py-3 text-white font-medium">S/ {parseFloat(p.precio).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle(p)}
                    className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors
                      ${p.activo ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                                 : 'bg-slate-700/50 text-slate-500 hover:bg-slate-700'}`}>
                    {p.activo ? 'Activo' : 'Inactivo'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => openEdit(p)} className="btn-ghost px-2 py-1 text-xs">Editar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={editing ? 'Editar producto' : 'Nuevo producto'} onClose={close}>
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="label">Nombre *</label>
                <input className="input" required value={form.nombre}
                  onChange={e => setForm({...form, nombre: e.target.value})} />
              </div>
              <div>
                <label className="label">Código de barras</label>
                <input className="input" value={form.codigoBarras || ''}
                  onChange={e => setForm({...form, codigoBarras: e.target.value})} />
              </div>
              <div>
                <label className="label">Unidad</label>
                <select className="input" value={form.unidadMedida}
                  onChange={e => setForm({...form, unidadMedida: e.target.value})}>
                  {['UND','KG','LT','MT'].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Precio venta *</label>
                <input className="input" type="number" step="0.01" required value={form.precio}
                  onChange={e => setForm({...form, precio: e.target.value})} />
              </div>
              <div>
                <label className="label">Costo</label>
                <input className="input" type="number" step="0.01" value={form.costo || ''}
                  onChange={e => setForm({...form, costo: e.target.value})} />
              </div>
              <div>
                <label className="label">Stock inicial</label>
                <input className="input" type="number" value={form.stock || ''}
                  onChange={e => setForm({...form, stock: e.target.value})} />
              </div>
              <div>
                <label className="label">Stock mínimo</label>
                <input className="input" type="number" value={form.stockMinimo || 0}
                  onChange={e => setForm({...form, stockMinimo: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="label">Categoría</label>
                <select className="input" value={form.categoriaId || ''}
                  onChange={e => setForm({...form, categoriaId: e.target.value})}>
                  <option value="">Sin categoría</option>
                  {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={close} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" className="btn-primary flex-1" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
