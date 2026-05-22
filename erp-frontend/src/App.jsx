import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';

import Login         from './pages/Login';
import Dashboard     from './pages/Dashboard';
import Ventas        from './pages/Ventas';
import Productos     from './pages/Productos';
import Clientes      from './pages/Clientes';
import Inventario    from './pages/Inventario';
import Caja          from './pages/Caja';
import Reportes      from './pages/Reportes';
import Usuarios      from './pages/Usuarios';
import PerfilEmpresa from './pages/PerfilEmpresa';
import ConfigBoleta  from './pages/ConfigBoleta';

function PrivateLayout({ children }) {
  const auth = useAuth();
  if (!auth?.token) return <Navigate to="/login" replace />;
  return (
    <div className="flex min-h-screen bg-gray-900">
      <Sidebar />
      <main className="flex-1 ml-56 overflow-y-auto">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard"     element={<PrivateLayout><Dashboard /></PrivateLayout>} />
      <Route path="/ventas"        element={<PrivateLayout><Ventas /></PrivateLayout>} />
      <Route path="/productos"     element={<PrivateLayout><Productos /></PrivateLayout>} />
      <Route path="/clientes"      element={<PrivateLayout><Clientes /></PrivateLayout>} />
      <Route path="/inventario"    element={<PrivateLayout><Inventario /></PrivateLayout>} />
      <Route path="/caja"          element={<PrivateLayout><Caja /></PrivateLayout>} />
      <Route path="/reportes"      element={<PrivateLayout><Reportes /></PrivateLayout>} />
      <Route path="/usuarios"      element={<PrivateLayout><Usuarios /></PrivateLayout>} />
      <Route path="/empresa"       element={<PrivateLayout><PerfilEmpresa /></PrivateLayout>} />
      <Route path="/config-boleta" element={<PrivateLayout><ConfigBoleta /></PrivateLayout>} />
      <Route path="*"              element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}