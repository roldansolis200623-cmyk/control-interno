import { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import api from '../api/axios';

const fmt = (n) => `S/ ${Number(n ?? 0).toFixed(2)}`;

export default function Reportes() {
  const [kpis, setKpis]             = useState(null);
  const [ventasDia, setVentasDia]   = useState([]);
  const [topProds, setTopProds]     = useState([]);
  const [stockBajo, setStockBajo]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [dias, setDias]             = useState(30);

  const load = async () => {
    setLoading(true);
    try {
      const [kRes, vRes, tRes, sRes] = await Promise.all([
        api.get('/reportes/dashboard'),
        api.get(`/reportes/ventas-por-dia?dias=${dias}`),
        api.get('/reportes/top-productos?limit=10'),
        api.get('/reportes/stock-bajo'),
      ]);
      setKpis(kRes.data?.data);
      setVentasDia(vRes.data?.data ?? []);
      setTopProds(tRes.data?.data ?? []);
      setStockBajo(sRes.data?.data ?? []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [dias]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400">Cargando reportes...</div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Reportes</h1>
        <button onClick={load}
          className="text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1.5 rounded-lg transition">
          ↻ Actualizar
        </button>
      </div>

      {/* KPIs */}
      {kpis && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KpiCard label="Ventas hoy" value={fmt(kpis.ventasHoy ?? kpis.totalHoy)} sub={`${kpis.cantidadHoy ?? 0} transacciones`} color="text-orange-400" />
          <KpiCard label="Ventas este mes" value={fmt(kpis.ventasMes ?? kpis.totalMes)} color="text-blue-400" />
          <KpiCard label="Productos activos" value={kpis.totalProductos ?? '-'} color="text-green-400" />
          <KpiCard label="Stock bajo" value={kpis.productosStockBajo ?? stockBajo.length} sub="requieren reposición" color="text-red-400" />
        </div>
      )}

      {/* Gráfico ventas por día */}
      <div className="bg-gray-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Ventas por día</h2>
          <div className="flex gap-2">
            {[7, 15, 30].map(d => (
              <button key={d} onClick={() => setDias(d)}
                className={`text-xs px-3 py-1 rounded-full transition ${
                  dias === d
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                }`}>
                {d}d
              </button>
            ))}
          </div>
        </div>
        {ventasDia.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Sin datos de ventas</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={ventasDia}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="fecha"
                tick={{ fill: '#9CA3AF', fontSize: 11 }}
                tickFormatter={v => {
                  if (!v) return '';
                  const d = new Date(v);
                  return `${d.getDate()}/${d.getMonth()+1}`;
                }}
              />
              <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }}
                tickFormatter={v => `S/${v}`} />
              <Tooltip
                contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: 8 }}
                labelStyle={{ color: '#D1D5DB' }}
                formatter={(v) => [`S/ ${Number(v).toFixed(2)}`, 'Total']}
                labelFormatter={v => v ? new Date(v).toLocaleDateString('es-PE') : v}
              />
              <Line type="monotone" dataKey="total"
                stroke="#F97316" strokeWidth={2}
                dot={{ fill: '#F97316', r: 3 }}
                activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Top productos + Stock bajo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top productos */}
        <div className="bg-gray-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Top 10 productos más vendidos</h2>
          {topProds.length === 0 ? (
            <p className="text-gray-500 text-center py-6">Sin datos</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topProds} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#9CA3AF', fontSize: 10 }}
                  tickFormatter={v => `${v}`} />
                <YAxis type="category" dataKey="nombre" width={110}
                  tick={{ fill: '#D1D5DB', fontSize: 10 }}
                  tickFormatter={v => v?.length > 16 ? v.slice(0, 16) + '…' : v} />
                <Tooltip
                  contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: 8 }}
                  labelStyle={{ color: '#D1D5DB' }}
                  formatter={(v, n) => [v, n === 'totalVendido' ? 'Unidades' : n]}
                />
                <Bar dataKey="totalVendido" radius={[0, 4, 4, 0]}>
                  {topProds.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#F97316' : i < 3 ? '#FB923C' : '#374151'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Stock bajo */}
        <div className="bg-gray-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">
            Productos con stock bajo
            {stockBajo.length > 0 && (
              <span className="ml-2 bg-red-900/40 text-red-400 text-xs px-2 py-0.5 rounded-full">
                {stockBajo.length}
              </span>
            )}
          </h2>
          {stockBajo.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-500">
              <span className="text-3xl mb-2">✓</span>
              <p>Todos los productos tienen stock suficiente</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {stockBajo.map(p => (
                <div key={p.id}
                  className="flex items-center justify-between bg-gray-700 rounded-lg px-3 py-2">
                  <div>
                    <p className="text-white text-sm">{p.nombre}</p>
                    <p className="text-gray-400 text-xs">Mínimo: {p.stockMinimo}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-sm ${p.stock === 0 ? 'text-red-400' : 'text-yellow-400'}`}>
                      {p.stock} {p.unidadMedida ?? ''}
                    </p>
                    <p className="text-gray-500 text-xs">
                      {p.stock === 0 ? '⚠ Sin stock' : `Faltan ${p.stockMinimo - p.stock}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabla resumen ventas por día */}
      {ventasDia.length > 0 && (
        <div className="bg-gray-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-700">
            <h2 className="text-white font-semibold">Detalle ventas por día</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-700 text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-right">N° Ventas</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Promedio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {[...ventasDia].reverse().map((row, i) => (
                <tr key={i} className="text-gray-300 hover:bg-gray-750">
                  <td className="px-4 py-2.5">
                    {row.fecha ? new Date(row.fecha).toLocaleDateString('es-PE', { weekday:'short', day:'numeric', month:'short' }) : '-'}
                  </td>
                  <td className="px-4 py-2.5 text-right">{row.cantidad ?? 0}</td>
                  <td className="px-4 py-2.5 text-right text-orange-400 font-medium">{fmt(row.total)}</td>
                  <td className="px-4 py-2.5 text-right text-gray-400">
                    {row.cantidad > 0 ? fmt((row.total / row.cantidad)) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, sub, color }) {
  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color ?? 'text-white'}`}>{value}</p>
      {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
    </div>
  );
}