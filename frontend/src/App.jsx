import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import LandingPage from "./pages/LandingPage";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import VistaCliente from "./pages/VistaCliente"; // 1. IMPORTA AQUÍ
import Inventario from "./pages/Inventario";
import Clientes from "./pages/Clientes";
import Ordenes from "./pages/Ordenes";
import Proveedores from "./pages/Proveedores";
import Reportes from "./pages/Reportes";
import Configuracion from "./pages/Configuracion";
import "./styles/global.css";

// Función auxiliar para decidir a dónde enviar al usuario
const RedirectDashboard = () => {
  const rol = localStorage.getItem("rol");
  return rol === "admin" ? <Navigate to="dashboard" replace /> : <Navigate to="cliente" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/restablecer" element={<ForgotPassword />} />

          <Route path="/app" element={<PrivateRoute><Layout /></PrivateRoute>}>
            {/* 2. REDIRECCIÓN INTELIGENTE AL ENTRAR A /app */}
            <Route index element={<RedirectDashboard />} />
            
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="cliente"   element={<VistaCliente />} /> 
            
            <Route path="inventario"    element={<Inventario />} />
            <Route path="clientes"      element={<Clientes />} />
            <Route path="ordenes"       element={<Ordenes />} />
            <Route path="proveedores"   element={<Proveedores />} />
            <Route path="reportes"      element={<Reportes />} />
            <Route path="configuracion" element={<Configuracion />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}