import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/dashboard',      label: 'Dashboard',     icon: '📊' },
  { to: '/ventas',         label: 'Ventas',         icon: '🛒' },
  { to: '/productos',      label: 'Productos',      icon: '📦' },
  { to: '/clientes',       label: 'Clientes',       icon: '👥' },
  { to: '/inventario',     label: 'Inventario',     icon: '🔄' },
  { to: '/caja',           label: 'Caja',           icon: '💰' },
  { to: '/reportes',       label: 'Reportes',       icon: '📈' },
  { to: '/usuarios',       label: 'Usuarios',       icon: '👤' },
  { to: '/empresa',        label: 'Mi Empresa',     icon: '🏢' },
  { to: '/config-boleta',  label: 'Config. Boleta', icon: '🖨️' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col h-screen fixed left-0 top-0">
      <div className="px-5 py-5 border-b border-gray-800">
        <p className="text-orange-500 font-bold text-lg">ERP</p>
        <p className="text-gray-500 text-xs">{user?.empresa ?? 'Sistema'}</p>
      </div>
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {nav.map(({ to, label, icon }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg mb-0.5 text-sm transition-colors ${
                isActive ? 'bg-orange-500/20 text-orange-400 font-medium'
                         : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
            <span className="text-base leading-none">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-gray-800">
        <p className="text-white text-sm font-medium truncate">{user?.nombre ?? 'Usuario'}</p>
        <p className="text-gray-500 text-xs truncate mb-3">{user?.email ?? ''}</p>
        <button onClick={() => { logout(); navigate('/login'); }}
          className="w-full text-left text-gray-400 hover:text-red-400 text-xs transition">
          ← Cerrar sesión
        </button>
      </div>
    </aside>
  );
}