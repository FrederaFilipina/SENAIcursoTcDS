import { Navigate, Route, Routes } from 'react-router-dom';
import Login from '../pages/Login.jsx';
import Cadastro from '../pages/Cadastro.jsx';
import Usuarios from '../pages/Usuarios.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/usuarios" element={<Usuarios />} />
      </Route>
      <Route path="/" element={<Navigate to="/usuarios" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
