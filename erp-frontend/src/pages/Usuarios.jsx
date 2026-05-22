import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando]   = useState(null); // usuario a editar
  const [showPass, setShowPass]   = useState(null);  // usuario para cambiar pass

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get('/usuarios?size=50');
      setUsuarios(r.data?.data?.content ?? []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const toggleActivo = async (u) => {
    try {
      await api.put(`/usuarios/${u.id}`, {
        nombre: u.nombre,
        rol: u.rol,
        activo: !u.activo,
      });
      await load();
    } catch (e) {
      alert(e.response?.data?.message ?? 'Error');
    }
  };

  const rolBadge = (rol) => {
    const map = {
      ADMIN:  'bg-purple-900/40 text-purple-400',
      CAJERO: 'bg-blue-900/40 text-blue-400',
    };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[rol] ?? 'bg-gray-700 text-gray-300'}`}>{rol}</span>;
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Usuarios</h1>
        <button
          onClick={() => { setEditando(null); setShowModal(true); }}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition"
        >
          + Nuevo Usuario
        </button>
      </div>

      <div className="bg-gray-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Cargando...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-700 text-gray-300 uppercase text-xs">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Rol</th>
                <th className="px-4 py-3 text-center">Estado</th>
                <th className="px-4 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {usuarios.map(u => (
                <tr key={u.id} className="text-gray-300 hover:bg-gray-750">
                  <td className="px-4 py-3 text-white font-medium">{u.nombre}</td>
                  <td className="px-4 py-3 text-gray-400">{u.email}</td>
                  <td className="px-4 py-3">{rolBadge(u.rol)}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => toggleActivo(u)}
                      className={`relative inline-flex h-5 w-9 rounded-full transition-colors ${u.activo ? 'bg-green-600' : 'bg-gray-600'}`}>
                      <span className={`inline-block h-4 w-4 rounded-full bg-white mt-0.5 transition-transform ${u.activo ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => { setEditando(u); setShowModal(true); }}
                        className="text-blue-400 hover:text-blue-300 text-xs px-2 py-1 rounded border border-blue-900 hover:border-blue-700 transition"
                      >Editar</button>
                      <button
                        onClick={() => setShowPass(u)}
                        className="text-yellow-400 hover:text-yellow-300 text-xs px-2 py-1 rounded border border-yellow-900 hover:border-yellow-700 transition"
                      >Contraseña</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <UsuarioModal
          usuario={editando}
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); load(); }}
        />
      )}

      {showPass && (
        <CambiarPassModal
          usuario={showPass}
          onClose={() => setShowPass(null)}
          onSuccess={() => setShowPass(null)}
        />
      )}
    </div>
  );
}

// ── Modal crear / editar usuario ─────────────────────────────────────────────
function UsuarioModal({ usuario, onClose, onSuccess }) {
  const [nombre, setNombre]   = useState(usuario?.nombre ?? '');
  const [email, setEmail]     = useState(usuario?.email ?? '');
  const [rol, setRol]         = useState(usuario?.rol ?? 'CAJERO');
  const [password, setPassword] = useState('');
  const [saving, setSaving]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (usuario) {
        await api.put(`/usuarios/${usuario.id}`, { nombre, rol, activo: usuario.activo });
      } else {
        if (password.length < 6) { alert('La contraseña debe tener al menos 6 caracteres'); setSaving(false); return; }
        await api.post('/usuarios', { nombre, email, rol, password });
      }
      onSuccess();
    } catch (e) {
      alert(e.response?.data?.message ?? 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={usuario ? 'Editar Usuario' : 'Nuevo Usuario'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Nombre completo">
          <input required value={nombre} onChange={e => setNombre(e.target.value)}
            className="input" placeholder="Juan Pérez" />
        </Field>

        {!usuario && (
          <Field label="Email">
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="input" placeholder="cajero@empresa.com" />
          </Field>
        )}

        <Field label="Rol">
          <select value={rol} onChange={e => setRol(e.target.value)} className="input">
            <option value="CAJERO">CAJERO</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </Field>

        {!usuario && (
          <Field label="Contraseña">
            <input required type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="input" placeholder="Mínimo 6 caracteres" minLength={6} />
          </Field>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition">Cancelar</button>
          <button type="submit" disabled={saving}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg font-medium transition disabled:opacity-40">
            {saving ? 'Guardando...' : usuario ? 'Guardar cambios' : 'Crear usuario'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Modal cambiar contraseña ──────────────────────────────────────────────────
function CambiarPassModal({ usuario, onClose, onSuccess }) {
  const [pass, setPass]     = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pass.length < 6) { alert('Mínimo 6 caracteres'); return; }
    setSaving(true);
    try {
      await api.patch(`/usuarios/${usuario.id}/password`, { password: pass });
      alert('Contraseña actualizada correctamente');
      onSuccess();
    } catch (e) {
      alert(e.response?.data?.message ?? 'Error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={`Cambiar contraseña — ${usuario.nombre}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Nueva contraseña">
          <input required type="password" value={pass} onChange={e => setPass(e.target.value)}
            className="input" placeholder="Mínimo 6 caracteres" minLength={6} />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white transition">Cancelar</button>
          <button type="submit" disabled={saving}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg font-medium transition disabled:opacity-40">
            {saving ? 'Guardando...' : 'Actualizar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Helpers UI ───────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
          <h3 className="text-white font-semibold text-lg">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">×</button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      {children}
    </div>
  );
}