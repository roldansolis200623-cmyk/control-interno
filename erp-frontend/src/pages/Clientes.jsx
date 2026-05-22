import { useEffect, useState } from 'react'
import api from '../api/axios'

const EMPTY = { nombre: '', tipoCliente: 'PERSONA', dni: '', ruc: '', telefono: '', email: '', direccion: '' }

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

export default function Clientes() {
  const [clientes, setClientes] = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [saving, setSaving]     = useState(false)
  const [search, setSearch]     = useState('')

  const load = async () => {
    setLoading(true)
    const { data } = await api.get('/clientes?size=100')
    setClientes(data.data?.content || data.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openNew  = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = c => { setEditing(c); setForm({ ...c }); setModal(true) }
  const close    = () => { setModal(false); setEditing(null) }

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) await api.put(`/clientes/${editing.id}`, form)
      else         await api.post('/clientes', form)
      close(); load()
    } catch (err) {
      alert(err.response?.data?.message || 'Error al guardar')
    } finally { setSaving(false) }
  }

  const filtered = clientes.filter(c =>
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    (c.dni || '').includes(search) ||
    (c.ruc || '').includes(search)
  )

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Clientes</h1>
          <p className="text-slate-500 text-sm">{clientes.length} clientes registrados</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo cliente
        </button>
      </div>

      <input className="input max-w-sm" placeholder="Buscar por nombre, DNI o RUC..."
        value={search} onChange={e => setSearch(e.target.value)} />

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2a2d3a]">
              {['Cliente','Documento','Teléfono','Email','Tipo',''].map(h => (
                <th key={h} className="text-left text-xs text-slate-500 font-medium px-4 py-3 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center text-slate-600 py-12">Cargando...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center text-slate-600 py-12">Sin clientes</td></tr>
            ) : filtered.map(c => (
              <tr key={c.id} className="border-b border-[#2a2d3a] hover:bg-[#2a2d3a]/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-500/10 flex items-center justify-center
                                    text-brand-400 font-semibold text-sm flex-shrink-0">
                      {c.nombre[0].toUpperCase()}
                    </div>
                    <p className="text-white font-medium">{c.nombre}</p>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400 font-mono text-xs">
                  {c.dni ? `DNI: ${c.dni}` : c.ruc ? `RUC: ${c.ruc}` : '—'}
                </td>
                <td className="px-4 py-3 text-slate-400">{c.telefono || '—'}</td>
                <td className="px-4 py-3 text-slate-400">{c.email || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium
                    ${c.tipoCliente === 'EMPRESA' ? 'bg-blue-500/10 text-blue-400' : 'bg-slate-700/50 text-slate-400'}`}>
                    {c.tipoCliente}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => openEdit(c)} className="btn-ghost px-2 py-1 text-xs">Editar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={editing ? 'Editar cliente' : 'Nuevo cliente'} onClose={close}>
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="label">Nombre / Razón social *</label>
                <input className="input" required value={form.nombre}
                  onChange={e => setForm({...form, nombre: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="label">Tipo</label>
                <select className="input" value={form.tipoCliente}
                  onChange={e => setForm({...form, tipoCliente: e.target.value})}>
                  <option value="PERSONA">Persona natural</option>
                  <option value="EMPRESA">Empresa</option>
                </select>
              </div>
              <div>
                <label className="label">DNI</label>
                <input className="input" maxLength={8} value={form.dni || ''}
                  onChange={e => setForm({...form, dni: e.target.value})} />
              </div>
              <div>
                <label className="label">RUC</label>
                <input className="input" maxLength={11} value={form.ruc || ''}
                  onChange={e => setForm({...form, ruc: e.target.value})} />
              </div>
              <div>
                <label className="label">Teléfono</label>
                <input className="input" value={form.telefono || ''}
                  onChange={e => setForm({...form, telefono: e.target.value})} />
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" value={form.email || ''}
                  onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="label">Dirección</label>
                <input className="input" value={form.direccion || ''}
                  onChange={e => setForm({...form, direccion: e.target.value})} />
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
