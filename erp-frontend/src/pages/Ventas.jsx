import { useState, useEffect, useMemo } from 'react';
import api from '../api/axios';
import TicketImpresion from '../components/TicketImpresion';

const fmt = (n) => `S/ ${Number(n ?? 0).toFixed(2)}`;
const fmtDate = (d) => d ? new Date(d).toLocaleString('es-PE', { dateStyle:'short', timeStyle:'short' }) : '-';

export default function Ventas() {
  const [ventas, setVentas]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showNueva, setShowNueva]     = useState(false);
  const [anulando, setAnulando]       = useState(null);
  const [ventaDetalle, setVentaDetalle] = useState(null);
  const [ventaTicket, setVentaTicket]   = useState(null); // para imprimir

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get('/ventas?size=50');
      setVentas(r.data?.data?.content ?? []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAnular = async (id) => {
    if (!window.confirm('¿Anular esta venta? El stock sera devuelto.')) return;
    setAnulando(id);
    try {
      await api.patch(`/ventas/${id}/anular`);
      await load();
    } catch (e) { alert(e.response?.data?.message ?? 'Error al anular'); }
    finally { setAnulando(null); }
  };

  // Al ver detalle, carga venta completa con detalles para poder imprimir
  const handleVerDetalle = async (v) => {
    try {
      const r = await api.get(`/ventas/${v.id}`);
      setVentaDetalle(r.data?.data ?? v);
    } catch { setVentaDetalle(v); }
  };

  const handleImprimirDirecto = async (v) => {
    try {
      const r = await api.get(`/ventas/${v.id}`);
      setVentaTicket(r.data?.data ?? v);
    } catch { setVentaTicket(v); }
  };

  const estadoBadge = (e) => {
    const map = {
      PAGADO:   'bg-green-900/40 text-green-400',
      PENDIENTE:'bg-yellow-900/40 text-yellow-400',
      ANULADO:  'bg-red-900/40 text-red-400',
    };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[e] ?? 'bg-gray-700 text-gray-300'}`}>{e}</span>;
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Ventas</h1>
        <button onClick={() => setShowNueva(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition">
          + Nueva Venta
        </button>
      </div>

      <div className="bg-gray-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Cargando...</div>
        ) : ventas.length === 0 ? (
          <div className="p-10 text-center text-gray-500">Sin ventas registradas</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-700 text-gray-300 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">N°</th>
                <th className="px-4 py-3 text-left">Cliente</th>
                <th className="px-4 py-3 text-left">Pago</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-left">Estado</th>
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {ventas.map((v) => (
                <tr key={v.id} className="text-gray-300 hover:bg-gray-750">
                  <td className="px-4 py-3 font-mono text-orange-400">{v.numeroVenta}</td>
                  <td className="px-4 py-3">{v.cliente?.nombre ?? <span className="text-gray-500 italic">Consumidor final</span>}</td>
                  <td className="px-4 py-3">{v.tipoPago}</td>
                  <td className="px-4 py-3 text-right font-medium text-white">{fmt(v.total)}</td>
                  <td className="px-4 py-3">{estadoBadge(v.estado)}</td>
                  <td className="px-4 py-3 text-gray-400">{fmtDate(v.fechaVenta)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-center">
                      <button onClick={() => handleVerDetalle(v)}
                        className="text-blue-400 hover:text-blue-300 text-xs px-2 py-1 rounded border border-blue-800 hover:border-blue-600 transition">
                        Ver
                      </button>
                      <button onClick={() => handleImprimirDirecto(v)}
                        className="text-orange-400 hover:text-orange-300 text-xs px-2 py-1 rounded border border-orange-800 hover:border-orange-600 transition">
                        🖨
                      </button>
                      {v.estado !== 'ANULADO' && (
                        <button onClick={() => handleAnular(v.id)} disabled={anulando === v.id}
                          className="text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded border border-red-900 hover:border-red-700 transition disabled:opacity-40">
                          {anulando === v.id ? '...' : 'Anular'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showNueva && (
        <NuevaVentaModal
          onClose={() => setShowNueva(false)}
          onSuccess={(ventaCreada) => {
            setShowNueva(false);
            load();
            // Abre ticket automáticamente al registrar
            if (ventaCreada) setVentaTicket(ventaCreada);
          }}
        />
      )}

      {ventaDetalle && (
        <DetalleVentaModal
          venta={ventaDetalle}
          onClose={() => setVentaDetalle(null)}
          onImprimir={(v) => { setVentaDetalle(null); setVentaTicket(v); }}
        />
      )}

      {ventaTicket && (
        <TicketImpresion
          venta={ventaTicket}
          onClose={() => setVentaTicket(null)}
        />
      )}
    </div>
  );
}

// ── Modal: Nueva Venta ────────────────────────────────────────────────────────
function NuevaVentaModal({ onClose, onSuccess }) {
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes]   = useState([]);
  const [busqueda, setBusqueda]   = useState('');
  const [carrito, setCarrito]     = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [tipoPago, setTipoPago]   = useState('CONTADO');
  const [descuento, setDescuento] = useState('0');
  const [observacion, setObservacion] = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  // Modo consumo libre (sin producto del catálogo)
  const [modoConsumo, setModoConsumo]       = useState(false);
  const [consumoDesc, setConsumoDesc]       = useState('CONSUMO');
  const [consumoMonto, setConsumoMonto]     = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/productos?size=200'),
      api.get('/clientes?size=200'),
    ]).then(([pRes, cRes]) => {
      setProductos(pRes.data?.data?.content ?? []);
      setClientes(cRes.data?.data?.content ?? []);
    }).catch(console.error)
      .finally(() => setLoadingData(false));
  }, []);

  const productosFiltrados = useMemo(() =>
    productos.filter(p =>
      p.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.codigoBarras?.includes(busqueda)
    ).slice(0, 20),
    [productos, busqueda]
  );

  const agregarProducto = (p) => {
    setCarrito(prev => {
      const existe = prev.find(i => i.producto?.id === p.id);
      if (existe) return prev.map(i => i.producto?.id === p.id ? { ...i, cantidad: i.cantidad + 1 } : i);
      return [...prev, { producto: p, cantidad: 1, precioUnitario: Number(p.precioVenta ?? p.precio ?? 0) }];
    });
    setBusqueda('');
  };

  const agregarConsumoLibre = () => {
    const monto = parseFloat(consumoMonto);
    if (!monto || monto <= 0) { alert('Ingresa un monto valido'); return; }
    setCarrito(prev => [...prev, {
      producto: null,
      descripcion: consumoDesc || 'CONSUMO',
      cantidad: 1,
      precioUnitario: monto,
    }]);
    setConsumoMonto('');
    setConsumoDesc('CONSUMO');
    setModoConsumo(false);
  };

  const cambiarCantidad = (idx, val) => {
    const n = parseInt(val);
    if (isNaN(n) || n < 1) return;
    setCarrito(prev => prev.map((i, k) => k === idx ? { ...i, cantidad: n } : i));
  };

  const cambiarPrecio = (idx, val) => {
    const n = parseFloat(val);
    if (isNaN(n) || n < 0) return;
    setCarrito(prev => prev.map((i, k) => k === idx ? { ...i, precioUnitario: n } : i));
  };

  const quitarItem = (idx) => setCarrito(prev => prev.filter((_, k) => k !== idx));

  const subtotalBruto = useMemo(() =>
    carrito.reduce((s, i) => s + i.cantidad * i.precioUnitario, 0), [carrito]);
  const descuentoNum  = parseFloat(descuento) || 0;
  const totalFinal    = Math.max(0, subtotalBruto - descuentoNum);
  const igv           = +(totalFinal - totalFinal / 1.18).toFixed(2);
  const subtotalSinIgv = +(totalFinal / 1.18).toFixed(2);

  const handleSubmit = async () => {
    if (carrito.length === 0) { alert('Agrega al menos un producto o consumo'); return; }
    setSubmitting(true);
    try {
      // Separa items con producto real de consumos libres
      const detalles = carrito.map(i => ({
        productoId: i.producto?.id ?? null,
        descripcion: i.descripcion ?? null,
        cantidad: i.cantidad,
        precioUnitario: i.precioUnitario,
        descuento: 0,
      }));

      const r = await api.post('/ventas', {
        clienteId: clienteId || null,
        tipoPago,
        descuento: descuentoNum,
        observacion: observacion || null,
        detalles: detalles.filter(d => d.productoId), // solo los que tienen producto
      });

      const ventaCreada = r.data?.data;
      // Enriquecer con carrito local para el ticket si hay consumos libres
      if (ventaCreada) {
        ventaCreada.detalles = ventaCreada.detalles?.length > 0
          ? ventaCreada.detalles
          : carrito.map(i => ({
              producto: i.producto,
              descripcion: i.descripcion,
              cantidad: i.cantidad,
              precioUnitario: i.precioUnitario,
              subtotal: i.cantidad * i.precioUnitario,
            }));
      }
      onSuccess(ventaCreada);
    } catch (e) {
      alert(e.response?.data?.message ?? 'Error al registrar venta');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700 shrink-0">
          <h3 className="text-white font-semibold text-lg">Nueva Venta</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">×</button>
        </div>

        {loadingData ? (
          <div className="p-10 text-center text-gray-400">Cargando...</div>
        ) : (
          <div className="flex flex-1 overflow-hidden">
            {/* PANEL IZQUIERDO */}
            <div className="flex-1 flex flex-col border-r border-gray-700 overflow-hidden">

              {/* Tabs: buscar producto / consumo libre */}
              <div className="flex gap-2 px-4 pt-4 pb-2 shrink-0">
                <button onClick={() => setModoConsumo(false)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition ${!modoConsumo ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}`}>
                  Buscar producto
                </button>
                <button onClick={() => setModoConsumo(true)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition ${modoConsumo ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}`}>
                  + Consumo libre
                </button>
              </div>

              {!modoConsumo ? (
                <>
                  <div className="px-4 pb-2 shrink-0">
                    <input type="text" placeholder="Buscar por nombre o codigo..."
                      value={busqueda} onChange={e => setBusqueda(e.target.value)}
                      className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
                      autoFocus />
                  </div>
                  {busqueda && (
                    <div className="mx-4 mb-2 bg-gray-700 rounded-lg overflow-y-auto max-h-44 shrink-0">
                      {productosFiltrados.length === 0 ? (
                        <p className="p-3 text-gray-400 text-sm">Sin resultados</p>
                      ) : productosFiltrados.map(p => (
                        <button key={p.id} onClick={() => agregarProducto(p)}
                          className="w-full text-left px-3 py-2 hover:bg-gray-600 transition flex justify-between items-center">
                          <div>
                            <p className="text-white text-sm">{p.nombre}</p>
                            <p className="text-gray-400 text-xs">Stock: {p.stock}</p>
                          </div>
                          <span className="text-orange-400 text-sm font-medium">
                            {fmt(p.precioVenta ?? p.precio)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                /* Consumo libre */
                <div className="px-4 pb-2 shrink-0 space-y-2">
                  <input type="text" placeholder="Descripcion (ej: SERVICIO, CONSUMO, REPARACION)"
                    value={consumoDesc} onChange={e => setConsumoDesc(e.target.value)}
                    className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500" />
                  <div className="flex gap-2">
                    <input type="number" min="0" step="0.01" placeholder="Monto S/"
                      value={consumoMonto} onChange={e => setConsumoMonto(e.target.value)}
                      className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
                      autoFocus
                      onKeyDown={e => e.key === 'Enter' && agregarConsumoLibre()} />
                    <button onClick={agregarConsumoLibre}
                      className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                      Agregar
                    </button>
                  </div>
                </div>
              )}

              {/* Carrito */}
              <div className="flex-1 overflow-y-auto px-4 pb-4">
                {carrito.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-gray-500 text-sm">
                    Agrega productos o un consumo libre
                  </div>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-400 text-xs uppercase border-b border-gray-700">
                        <th className="py-2 text-left">Descripcion</th>
                        <th className="py-2 text-center w-16">Cant.</th>
                        <th className="py-2 text-right w-20">Precio</th>
                        <th className="py-2 text-right w-20">Total</th>
                        <th className="py-2 w-6"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {carrito.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-2 text-white">
                            {item.producto?.nombre ?? item.descripcion}
                            {!item.producto && <span className="ml-1 text-xs text-orange-400 bg-orange-900/30 px-1 rounded">libre</span>}
                          </td>
                          <td className="py-2 text-center">
                            <input type="number" min="1" value={item.cantidad}
                              onChange={e => cambiarCantidad(idx, e.target.value)}
                              className="w-12 bg-gray-700 text-white text-center rounded px-1 py-0.5 text-sm outline-none focus:ring-1 focus:ring-orange-500" />
                          </td>
                          <td className="py-2 text-right">
                            <input type="number" min="0" step="0.01" value={item.precioUnitario}
                              onChange={e => cambiarPrecio(idx, e.target.value)}
                              className="w-20 bg-gray-700 text-white text-right rounded px-1 py-0.5 text-sm outline-none focus:ring-1 focus:ring-orange-500" />
                          </td>
                          <td className="py-2 text-right text-white font-medium">
                            {fmt(item.cantidad * item.precioUnitario)}
                          </td>
                          <td className="py-2 text-center">
                            <button onClick={() => quitarItem(idx)} className="text-red-500 hover:text-red-400 text-lg">×</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* PANEL DERECHO */}
            <div className="w-72 flex flex-col p-4 space-y-4 overflow-y-auto shrink-0">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Cliente (opcional)</label>
                <select value={clienteId} onChange={e => setClienteId(e.target.value)}
                  className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500">
                  <option value="">Consumidor final</option>
                  {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Tipo de pago</label>
                <div className="flex gap-2">
                  {['CONTADO','CREDITO'].map(t => (
                    <button key={t} onClick={() => setTipoPago(t)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${tipoPago === t ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Descuento (S/)</label>
                <input type="number" min="0" step="0.01" value={descuento}
                  onChange={e => setDescuento(e.target.value)}
                  className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500" />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Observacion</label>
                <textarea value={observacion} onChange={e => setObservacion(e.target.value)}
                  rows={2} placeholder="Opcional..."
                  className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500 resize-none" />
              </div>

              {/* Totales */}
              <div className="bg-gray-700 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal (sin IGV)</span><span>{fmt(subtotalSinIgv)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>IGV 18%</span><span>{fmt(igv)}</span>
                </div>
                {descuentoNum > 0 && (
                  <div className="flex justify-between text-red-400">
                    <span>Descuento</span><span>- {fmt(descuentoNum)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white font-bold text-base border-t border-gray-600 pt-2">
                  <span>Total</span>
                  <span className="text-orange-400">{fmt(totalFinal)}</span>
                </div>
              </div>

              <button onClick={handleSubmit} disabled={submitting || carrito.length === 0}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold text-base transition disabled:opacity-40 disabled:cursor-not-allowed">
                {submitting ? 'Registrando...' : `Registrar ${carrito.length > 0 ? fmt(totalFinal) : ''}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Modal: Detalle de Venta ───────────────────────────────────────────────────
function DetalleVentaModal({ venta, onClose, onImprimir }) {
  const v = venta;
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
          <div>
            <h3 className="text-white font-semibold text-lg">{v.numeroVenta}</h3>
            <p className="text-gray-400 text-xs">{fmtDate(v.fechaVenta)}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">×</button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-gray-400 text-xs">Cliente</p><p className="text-white">{v.cliente?.nombre ?? 'Consumidor final'}</p></div>
            <div><p className="text-gray-400 text-xs">Cajero</p><p className="text-white">{v.usuario?.nombre ?? '-'}</p></div>
            <div><p className="text-gray-400 text-xs">Tipo pago</p><p className="text-white">{v.tipoPago}</p></div>
            <div><p className="text-gray-400 text-xs">Estado</p>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${v.estado==='PAGADO'?'bg-green-900/40 text-green-400':v.estado==='ANULADO'?'bg-red-900/40 text-red-400':'bg-yellow-900/40 text-yellow-400'}`}>{v.estado}</span>
            </div>
          </div>
          {v.detalles?.length > 0 && (
            <table className="w-full text-sm">
              <thead><tr className="text-gray-400 text-xs border-b border-gray-700">
                <th className="pb-1 text-left">Producto</th>
                <th className="pb-1 text-center">Cant.</th>
                <th className="pb-1 text-right">P.Unit.</th>
                <th className="pb-1 text-right">Subtotal</th>
              </tr></thead>
              <tbody>
                {v.detalles.map((d,i) => (
                  <tr key={i} className="border-b border-gray-700/50">
                    <td className="py-1.5 text-white">{d.producto?.nombre ?? '-'}</td>
                    <td className="py-1.5 text-center text-gray-300">{d.cantidad}</td>
                    <td className="py-1.5 text-right text-gray-300">{fmt(d.precioUnitario)}</td>
                    <td className="py-1.5 text-right text-white">{fmt(d.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="bg-gray-700 rounded-lg p-3 space-y-1 text-sm">
            <div className="flex justify-between text-gray-400"><span>Subtotal</span><span>{fmt(v.subtotal)}</span></div>
            <div className="flex justify-between text-gray-400"><span>IGV</span><span>{fmt(v.igv)}</span></div>
            {Number(v.descuento)>0 && <div className="flex justify-between text-red-400"><span>Descuento</span><span>- {fmt(v.descuento)}</span></div>}
            <div className="flex justify-between text-white font-bold border-t border-gray-600 pt-1"><span>Total</span><span className="text-orange-400">{fmt(v.total)}</span></div>
          </div>
        </div>
        <div className="px-6 pb-5 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition text-sm">Cerrar</button>
          <button onClick={() => onImprimir(v)}
            className="flex-1 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition text-sm">
            🖨 Imprimir ticket
          </button>
        </div>
      </div>
    </div>
  );
}