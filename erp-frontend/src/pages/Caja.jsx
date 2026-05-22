import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Caja() {
  const [caja, setCaja]           = useState(null);
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  // Modal apertura
  const [showAbrir, setShowAbrir]       = useState(false);
  const [montoApertura, setMontoApertura] = useState('');
  const [descApertura, setDescApertura]  = useState('');

  // Modal cierre
  const [showCerrar, setShowCerrar]   = useState(false);
  const [montoCierre, setMontoCierre] = useState('');

  // Modal movimiento
  const [showMov, setShowMov]   = useState(false);
  const [movTipo, setMovTipo]   = useState('INGRESO');
  const [movMonto, setMovMonto] = useState('');
  const [movConcepto, setMovConcepto] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/caja/actual');
      const cajaData = res.data?.data ?? null;
      setCaja(cajaData);

      if (cajaData?.id) {
        const movRes = await api.get(`/caja/${cajaData.id}/movimientos`);
        setMovimientos(movRes.data?.data ?? []);
      } else {
        setMovimientos([]);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        // No hay caja abierta — es un estado válido
        setCaja(null);
        setMovimientos([]);
      } else {
        setError('Error al cargar la caja');
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // ── Acciones ────────────────────────────────────────────────────────────

  const handleAbrir = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/caja/abrir', {
        montoApertura: parseFloat(montoApertura),
        descripcion: descApertura,
      });
      setShowAbrir(false);
      setMontoApertura('');
      setDescApertura('');
      await load();
    } catch (err) {
      alert(err.response?.data?.message ?? 'Error al abrir caja');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCerrar = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/caja/cerrar', { montoCierre: parseFloat(montoCierre) });
      setShowCerrar(false);
      setMontoCierre('');
      await load();
    } catch (err) {
      alert(err.response?.data?.message ?? 'Error al cerrar caja');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMovimiento = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/caja/movimiento', {
        tipo: movTipo,
        monto: parseFloat(movMonto),
        concepto: movConcepto,
      });
      setShowMov(false);
      setMovMonto('');
      setMovConcepto('');
      await load();
    } catch (err) {
      alert(err.response?.data?.message ?? 'Error al registrar movimiento');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400 text-lg">Cargando caja...</div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Caja</h1>
        {!caja ? (
          <button
            onClick={() => setShowAbrir(true)}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition"
          >
            + Abrir Caja
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={() => setShowMov(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition"
            >
              + Movimiento
            </button>
            <button
              onClick={() => setShowCerrar(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition"
            >
              Cerrar Caja
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-600 text-red-300 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Sin caja abierta */}
      {!caja && !error && (
        <div className="bg-gray-800 rounded-xl p-12 text-center">
          <div className="text-6xl mb-4">💰</div>
          <p className="text-gray-300 text-lg mb-2">No hay caja abierta</p>
          <p className="text-gray-500 text-sm mb-6">Abre una caja para comenzar a registrar ventas</p>
          <button
            onClick={() => setShowAbrir(true)}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium transition"
          >
            Abrir Caja Ahora
          </button>
        </div>
      )}

      {/* Caja activa */}
      {caja && (
        <>
          {/* Tarjetas resumen */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card label="Estado" value={caja.estado} color={caja.estado === 'ABIERTA' ? 'text-green-400' : 'text-red-400'} />
            <Card label="Monto Apertura" value={`S/ ${Number(caja.montoApertura ?? 0).toFixed(2)}`} />
            <Card label="Total Ventas" value={`S/ ${Number(caja.totalVentas ?? 0).toFixed(2)}`} />
            <Card label="Apertura" value={caja.fechaApertura ? new Date(caja.fechaApertura).toLocaleString('es-PE') : '-'} />
          </div>

          {/* Tabla movimientos */}
          <div className="bg-gray-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-700">
              <h2 className="text-white font-semibold">Movimientos de Caja</h2>
            </div>
            {movimientos.length === 0 ? (
              <div className="p-8 text-center text-gray-500">Sin movimientos registrados</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-700 text-gray-300 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3 text-left">Tipo</th>
                    <th className="px-4 py-3 text-left">Concepto</th>
                    <th className="px-4 py-3 text-right">Monto</th>
                    <th className="px-4 py-3 text-left">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {movimientos.map((m) => (
                    <tr key={m.id} className="text-gray-300 hover:bg-gray-750">
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          m.tipo === 'INGRESO'
                            ? 'bg-green-900/40 text-green-400'
                            : 'bg-red-900/40 text-red-400'
                        }`}>{m.tipo}</span>
                      </td>
                      <td className="px-4 py-3">{m.concepto ?? '-'}</td>
                      <td className={`px-4 py-3 text-right font-medium ${
                        m.tipo === 'INGRESO' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {m.tipo === 'INGRESO' ? '+' : '-'} S/ {Number(m.monto).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-gray-400">
                        {m.fechaMovimiento ? new Date(m.fechaMovimiento).toLocaleString('es-PE') : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ── Modal Abrir Caja ─────────────────────────────────────────── */}
      {showAbrir && (
        <Modal title="Abrir Caja" onClose={() => setShowAbrir(false)}>
          <form onSubmit={handleAbrir} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Monto de apertura (S/)</label>
              <input
                type="number" step="0.01" min="0" required
                value={montoApertura}
                onChange={(e) => setMontoApertura(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Descripción (opcional)</label>
              <input
                type="text"
                value={descApertura}
                onChange={(e) => setDescApertura(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="Turno mañana..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowAbrir(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition">Cancelar</button>
              <button type="submit" disabled={submitting}
                className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg font-medium transition">
                {submitting ? 'Abriendo...' : 'Abrir Caja'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── Modal Cerrar Caja ────────────────────────────────────────── */}
      {showCerrar && (
        <Modal title="Cerrar Caja" onClose={() => setShowCerrar(false)}>
          <form onSubmit={handleCerrar} className="space-y-4">
            <div className="bg-gray-700 rounded-lg p-4 text-sm text-gray-300 space-y-1">
              <div className="flex justify-between">
                <span>Monto apertura:</span>
                <span>S/ {Number(caja.montoApertura ?? 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Total ventas:</span>
                <span className="text-green-400">S/ {Number(caja.totalVentas ?? 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-medium text-white border-t border-gray-600 pt-1 mt-1">
                <span>Esperado en caja:</span>
                <span>S/ {(Number(caja.montoApertura ?? 0) + Number(caja.totalVentas ?? 0)).toFixed(2)}</span>
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Monto contado en caja (S/)</label>
              <input
                type="number" step="0.01" min="0" required
                value={montoCierre}
                onChange={(e) => setMontoCierre(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-red-500"
                placeholder="0.00"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowCerrar(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition">Cancelar</button>
              <button type="submit" disabled={submitting}
                className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg font-medium transition">
                {submitting ? 'Cerrando...' : 'Cerrar Caja'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── Modal Movimiento ─────────────────────────────────────────── */}
      {showMov && (
        <Modal title="Registrar Movimiento" onClose={() => setShowMov(false)}>
          <form onSubmit={handleMovimiento} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Tipo</label>
              <select
                value={movTipo}
                onChange={(e) => setMovTipo(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="INGRESO">INGRESO</option>
                <option value="EGRESO">EGRESO</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Monto (S/)</label>
              <input
                type="number" step="0.01" min="0.01" required
                value={movMonto}
                onChange={(e) => setMovMonto(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Concepto</label>
              <input
                type="text" required
                value={movConcepto}
                onChange={(e) => setMovConcepto(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Descripción del movimiento..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowMov(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition">Cancelar</button>
              <button type="submit" disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition">
                {submitting ? 'Guardando...' : 'Registrar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ── Componentes auxiliares ──────────────────────────────────────────────────

function Card({ label, value, color = 'text-white' }) {
  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-lg font-bold ${color}`}>{value}</p>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
          <h3 className="text-white font-semibold text-lg">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl leading-none">×</button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}