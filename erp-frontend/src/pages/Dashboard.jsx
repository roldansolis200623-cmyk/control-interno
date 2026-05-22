import { useEffect, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import api from '../api/axios'

function StatCard({ label, value, sub, icon, color = 'brand' }) {
  const colors = {
    brand:  'text-brand-400 bg-brand-500/10 border-brand-500/20',
    green:  'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    amber:  'text-amber-400 bg-amber-500/10 border-amber-500/20',
    red:    'text-red-400 bg-red-500/10 border-red-500/20',
    blue:   'text-blue-400 bg-blue-500/10 border-blue-500/20',
  }
  return (
    <div className="stat-card animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2">{label}</p>
          <p className="text-2xl font-bold text-white">{value ?? '—'}</p>
          {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${colors[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

const fmt = n => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(n || 0)

export default function Dashboard() {
  const [data,  setData]  = useState(null)
  const [chart, setChart] = useState([])
  const [top,   setTop]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/dashboard'),
      api.get('/dashboard/ventas-30-dias'),
      api.get('/dashboard/top-productos')
    ]).then(([d, v, t]) => {
      setData(d.data.data)
      // Formatea para Recharts
      const raw = v.data.data || []
      setChart(raw.slice(0, 14).reverse().map(r => ({
        dia:   r.periodo?.slice(0, 10) || '',
        total: parseFloat(r.total || 0)
      })))
      setTop(t.data.data || [])
    }).catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-slate-500 text-sm animate-pulse">Cargando dashboard...</div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          {new Date().toLocaleDateString('es-PE', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Ventas hoy"
          value={fmt(data?.totalVentasHoy)}
          sub={`${data?.cantidadVentasHoy ?? 0} transacciones`}
          color="brand"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard
          label="Ventas del mes"
          value={fmt(data?.totalVentasMes)}
          sub={`${data?.cantidadVentasMes ?? 0} transacciones`}
          color="green"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
        />
        <StatCard
          label="Clientes"
          value={data?.totalClientes ?? 0}
          color="blue"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <StatCard
          label="Stock bajo"
          value={data?.productosStockBajo ?? 0}
          sub="productos bajo mínimo"
          color={data?.productosStockBajo > 0 ? 'red' : 'green'}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
        />
      </div>

      {/* Caja status */}
      <div className={`card flex items-center gap-4 border-l-4 ${data?.cajaAbierta ? 'border-l-emerald-500' : 'border-l-slate-600'}`}>
        <div className={`w-3 h-3 rounded-full ${data?.cajaAbierta ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]' : 'bg-slate-600'}`} />
        <div>
          <p className="text-white font-medium text-sm">
            Caja {data?.cajaAbierta ? 'abierta' : 'cerrada'}
          </p>
          {data?.cajaAbierta && (
            <p className="text-slate-400 text-xs">Saldo actual: {fmt(data?.saldoCaja)}</p>
          )}
        </div>
      </div>

      {/* Chart + Top */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

        {/* Chart */}
        <div className="card xl:col-span-2">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">Ventas últimos 14 días</h2>
          {chart.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-600 text-sm">
              Sin datos de ventas aún
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chart}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3a" />
                <XAxis dataKey="dia" tick={{ fill: '#64748b', fontSize: 11 }}
                       tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }}
                       tickFormatter={v => `S/${v}`} />
                <Tooltip
                  contentStyle={{ background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: 12 }}
                  labelStyle={{ color: '#94a3b8', fontSize: 12 }}
                  formatter={v => [fmt(v), 'Total']}
                />
                <Area type="monotone" dataKey="total" stroke="#f97316"
                      strokeWidth={2} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top productos */}
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">Top productos</h2>
          {top.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-600 text-sm">
              Sin ventas registradas
            </div>
          ) : (
            <div className="space-y-3">
              {top.slice(0, 6).map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-slate-600 font-mono text-xs w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-300 text-sm truncate">{p.producto}</p>
                    <p className="text-slate-600 text-xs">{p.cantidad} unidades</p>
                  </div>
                  <span className="text-brand-400 text-xs font-medium">{fmt(p.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  )
}
