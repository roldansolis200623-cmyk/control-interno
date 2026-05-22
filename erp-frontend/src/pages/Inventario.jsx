import { useEffect, useState } from 'react'
import api from '../api/axios'

const fmt = n => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(n || 0)

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1d27] border border-[#2a2d3a] rounded-2xl w-full max-w-md shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2d3a]">
          <h2 className="text-white font-semibold">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white">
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

export default function Inventario() {
  const [movs, setMovs]         = useState([])
  const [productos, setProductos] = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(null) // 'entrada' | 'ajuste' | 'kardex'
  const [selProd, setSelProd]   = useState('')
  const [form, setForm]         = useState({ cantidad: '', costo: '', motivo: '', nuevoStock: '' })
  const [saving, setSaving]     = useState(false)
  const [kardex, setKardex]     = useState([])

  const load = async () => {
    setLoading(true)
    const [m, p] = await Promise.all([
      api.get('/inventario?size=50'),
      api.get('/productos?size=100')
    ])
    setMovs(m.data.data?.content || [])
    setProductos(p.data.data?.content || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const verKardex = async prod => {
    setSelProd(prod)
    const { data } = await api.get(`/inventario/kardex/${prod.id}`)
    setKardex(data.data?.content || [])
    setModal('kardex')
  }

  const registrarEntrada = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/inventario/entrada', {
        productoId: selProd,
        cantidad: parseInt(form.cantidad),
        costo: form.costo ? parseFloat(form.costo) : undefined,
        motivo: form.motivo || 'Entrada de stock'
      })
      setModal(null); setForm({ cantidad: '', costo: '', motivo: '', nuevoStock: '' }); load()
    } catch (e) { alert(e.response?.data?.message || 'Error') }
    setSaving(false)
  }

  const registrarAjuste = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/inventario/ajuste', {
        productoId: selProd,
        nuevoStock: parseInt(form.nuevoStock),
        motivo: form.motivo || 'Ajuste de inventario'
      })
      setModal(null); setForm({ cantidad: '', costo: '', motivo: '', nuevoStock: '' }); load()
    } catch (e) { alert(e.response?.data?.message || 'Error') }
    setSaving(false)
  }

  const tipoColor = t => ({
    ENTRADA: 'text-emerald-400 bg-emerald-500/10',
    SALIDA:  'text-red-400 bg-red-500/10',
    AJUSTE:  'text-amber-400 bg-amber-500/10',
  }[t] || 'text-slate-400 bg-slate-700/50')

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Inventario</h1>
          <p className="text-slate-500 text-sm">Kardex y movimientos de stock</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setModal('entrada'); setSelProd('') }}
            className="btn-primary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Entrada
          </button>
          <button onClick={() => { setModal('ajuste'); setSelProd('') }}
            className="btn-ghost border border-[#2a2d3a]">
            Ajuste
          </button>
        </div>
      </div>

      {/* Tabla stock actual */}
      <div className="card p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#2a2d3a]">
          <p className="text-sm font-medium text-slate-300">Stock actual por producto</p>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2a2d3a]">
              {['Producto','Stock','Mín.','Estado','Kardex'].map(h => (
                <th key={h} className="text-left text-xs text-slate-500 font-medium px-4 py-3 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center text-slate-600 py-12">Cargando...</td></tr>
            ) : productos.length === 0 ? (
              <tr><td colSpan={5} className="text-center text-slate-600 py-12">Sin productos</td></tr>
            ) : productos.map(p => (
              <tr key={p.id} className="border-b border-[#2a2d3a] hover:bg-[#2a2d3a]/30">
                <td className="px-4 py-3">
                  <p className="text-white font-medium">{p.nombre}</p>
                  <p className="text-slate-500 text-xs">{p.unidadMedida}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`font-bold text-lg ${p.stock <= p.stockMinimo ? 'text-red-400' : 'text-emerald-400'}`}>
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">{p.stockMinimo}</td>
                <td className="px-4 py-3">
                  {p.stock <= p.stockMinimo ? (
                    <span className="text-xs px-2.5 py-1 rounded-full bg-red-500/10 text-red-400 font-medium">
                      Stock bajo
                    </span>
                  ) : (
                    <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">
                      OK
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => verKardex(p)} className="btn-ghost px-2 py-1 text-xs">
                    Ver kardex
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Últimos movimientos */}
      <div className="card">
        <h2 className="text-sm font-semibold text-slate-300 mb-4">Últimos movimientos</h2>
        <div className="space-y-2">
          {movs.length === 0 ? (
            <p className="text-slate-600 text-sm text-center py-4">Sin movimientos registrados</p>
          ) : movs.map((m, i) => (
            <div key={i} className="flex items-center gap-4 py-2 border-b border-[#2a2d3a]">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tipoColor(m.tipo)}`}>{m.tipo}</span>
              <div className="flex-1 min-w-0">
                <p className="text-slate-300 text-sm truncate">{m.producto?.nombre}</p>
                <p className="text-slate-600 text-xs">{m.motivo}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-white text-sm font-medium">{m.cantidad} uds</p>
                <p className="text-slate-600 text-xs">{m.stockAntes} → {m.stockDespues}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Entrada */}
      {modal === 'entrada' && (
        <Modal title="Registrar entrada de stock" onClose={() => setModal(null)}>
          <form onSubmit={registrarEntrada} className="space-y-4">
            <div>
              <label className="label">Producto *</label>
              <select className="input" required value={selProd} onChange={e => setSelProd(e.target.value)}>
                <option value="">Selecciona un producto</option>
                {productos.map(p => <option key={p.id} value={p.id}>{p.nombre} (stock: {p.stock})</option>)}
              </select>
            </div>
            <div>
              <label className="label">Cantidad *</label>
              <input className="input" type="number" required min="1" value={form.cantidad}
                onChange={e => setForm({...form, cantidad: e.target.value})} />
            </div>
            <div>
              <label className="label">Nuevo costo (opcional)</label>
              <input className="input" type="number" step="0.01" value={form.costo}
                onChange={e => setForm({...form, costo: e.target.value})} />
            </div>
            <div>
              <label className="label">Motivo</label>
              <input className="input" placeholder="Compra, devolución..." value={form.motivo}
                onChange={e => setForm({...form, motivo: e.target.value})} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setModal(null)} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" className="btn-primary flex-1" disabled={saving}>
                {saving ? 'Guardando...' : 'Registrar'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Ajuste */}
      {modal === 'ajuste' && (
        <Modal title="Ajuste de inventario" onClose={() => setModal(null)}>
          <form onSubmit={registrarAjuste} className="space-y-4">
            <div>
              <label className="label">Producto *</label>
              <select className="input" required value={selProd} onChange={e => setSelProd(e.target.value)}>
                <option value="">Selecciona un producto</option>
                {productos.map(p => <option key={p.id} value={p.id}>{p.nombre} (stock: {p.stock})</option>)}
              </select>
            </div>
            <div>
              <label className="label">Nuevo stock real *</label>
              <input className="input" type="number" required min="0" value={form.nuevoStock}
                onChange={e => setForm({...form, nuevoStock: e.target.value})} />
            </div>
            <div>
              <label className="label">Motivo</label>
              <input className="input" placeholder="Inventario físico, merma..." value={form.motivo}
                onChange={e => setForm({...form, motivo: e.target.value})} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setModal(null)} className="btn-ghost flex-1">Cancelar</button>
              <button type="submit" className="btn-primary flex-1" disabled={saving}>
                {saving ? 'Guardando...' : 'Ajustar'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Kardex */}
      {modal === 'kardex' && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1d27] border border-[#2a2d3a] rounded-2xl w-full max-w-2xl shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2d3a]">
              <h2 className="text-white font-semibold">Kardex — {selProd?.nombre}</h2>
              <button onClick={() => setModal(null)} className="text-slate-500 hover:text-white">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#2a2d3a]">
                    {['Fecha','Tipo','Cant.','Antes','Después','Motivo'].map(h => (
                      <th key={h} className="text-left text-xs text-slate-500 px-3 py-2 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {kardex.length === 0 ? (
                    <tr><td colSpan={6} className="text-center text-slate-600 py-8">Sin movimientos</td></tr>
                  ) : kardex.map((k, i) => (
                    <tr key={i} className="border-b border-[#2a2d3a]">
                      <td className="px-3 py-2 text-slate-500 text-xs">
                        {new Date(k.fechaMovimiento).toLocaleDateString('es-PE')}
                      </td>
                      <td className="px-3 py-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${tipoColor(k.tipo)}`}>{k.tipo}</span>
                      </td>
                      <td className="px-3 py-2 text-white font-medium">{k.cantidad}</td>
                      <td className="px-3 py-2 text-slate-500">{k.stockAntes}</td>
                      <td className="px-3 py-2 text-white">{k.stockDespues}</td>
                      <td className="px-3 py-2 text-slate-500 text-xs">{k.motivo || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
