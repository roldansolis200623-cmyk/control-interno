import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function PerfilEmpresa() {
  const { user } = useAuth();
  const [empresa, setEmpresa] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);

  // Form fields
  const [nombre, setNombre]       = useState('');
  const [ruc, setRuc]             = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono]   = useState('');
  const [timezone, setTimezone]   = useState('America/Lima');

  useEffect(() => {
    const load = async () => {
      try {
        const empresaId = user?.empresaId;
        if (!empresaId) return;
        const r = await api.get(`/empresas/${empresaId}`);
        const e = r.data?.data;
        setEmpresa(e);
        setNombre(e?.nombre ?? '');
        setRuc(e?.ruc ?? '');
        setDireccion(e?.direccion ?? '');
        setTelefono(e?.telefono ?? '');
        setTimezone(e?.timezone ?? 'America/Lima');
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await api.put(`/empresas/${empresa.id}`, {
        nombre, ruc, direccion, telefono, timezone,
        activo: empresa.activo,
        plan: empresa.plan,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert(err.response?.data?.message ?? 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400">Cargando...</div>
    </div>
  );

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-white mb-6">Perfil de Empresa</h1>

      {/* Info plan */}
      <div className="bg-gray-800 rounded-xl p-4 mb-6 flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-xs uppercase tracking-wide">Plan actual</p>
          <p className="text-orange-400 font-bold text-lg">{empresa?.plan ?? 'BASICO'}</p>
        </div>
        <div className="text-right">
          <p className="text-gray-400 text-xs uppercase tracking-wide">Estado</p>
          <span className="bg-green-900/40 text-green-400 text-xs px-2 py-1 rounded-full">
            {empresa?.activo ? 'Activo' : 'Inactivo'}
          </span>
        </div>
      </div>

      {/* Formulario */}
      <form onSubmit={handleSave} className="bg-gray-800 rounded-xl p-6 space-y-5">
        <h2 className="text-white font-semibold border-b border-gray-700 pb-3">Datos generales</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs text-gray-400 mb-1">Nombre de la empresa *</label>
            <input required value={nombre} onChange={e => setNombre(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Ferretería El Tornillo S.A.C." />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">RUC</label>
            <input value={ruc} onChange={e => setRuc(e.target.value)}
              maxLength={11}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="20123456789" />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Teléfono</label>
            <input value={telefono} onChange={e => setTelefono(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="01-234-5678" />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs text-gray-400 mb-1">Dirección</label>
            <input value={direccion} onChange={e => setDireccion(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Av. Los Alisos 123, Lima" />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Zona horaria</label>
            <select value={timezone} onChange={e => setTimezone(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500">
              <option value="America/Lima">America/Lima (UTC-5)</option>
              <option value="America/Bogota">America/Bogota (UTC-5)</option>
              <option value="America/Santiago">America/Santiago (UTC-4)</option>
              <option value="America/Buenos_Aires">America/Buenos_Aires (UTC-3)</option>
              <option value="America/Mexico_City">America/Mexico_City (UTC-6)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {saved && (
            <span className="text-green-400 text-sm flex items-center gap-1">
              ✓ Guardado correctamente
            </span>
          )}
          <div className="ml-auto">
            <button type="submit" disabled={saving}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-40">
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </form>

      {/* Info empresa ID */}
      <div className="mt-4 bg-gray-800 rounded-xl p-4">
        <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">ID de empresa (tenant)</p>
        <p className="text-gray-500 font-mono text-xs break-all">{empresa?.id}</p>
      </div>
    </div>
  );
}