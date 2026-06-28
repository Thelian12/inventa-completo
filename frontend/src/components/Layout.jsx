import { useState, useEffect, useMemo } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Layout.css";

const allMenuItems = [
  { path: "/app/dashboard",     icon: "fas fa-home",         label: "Dashboard",   rol: "admin" },
  { path: "/app/inventario",    icon: "fas fa-box",          label: "Inventario",  rol: "admin" },
  { path: "/app/clientes",      icon: "fas fa-user-friends", label: "Clientes",    rol: "admin" },
  { path: "/app/ordenes",       icon: "fas fa-shopping-cart",label: "Órdenes",     rol: "admin" },
  { path: "/app/proveedores",   icon: "fas fa-truck",        label: "Proveedores", rol: "admin" },
  { path: "/app/reportes",      icon: "fas fa-chart-bar",    label: "Reportes",    rol: "admin" },
  { path: "/app/configuracion", icon: "fas fa-cog",          label: "Configuración", rol: "admin" },
  { path: "/app/cliente",       icon: "fas fa-store",        label: "Catálogo",    rol: "cliente" },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("sidebarState") === "collapsed");
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  // El uso de useMemo evita recalcular el filtro en cada render innecesariamente
  const menuItems = useMemo(() => {
    const rolActual = usuario?.rol || "admin";
    return allMenuItems.filter(item => item.rol === rolActual || item.rol === "ambos");
  }, [usuario]);

  const handleLogout = () => {
    localStorage.clear();
    logout();
    navigate("/login");
  };

  return (
    <div className="container">
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        {/* ... tu logo y contenido */}

        <ul>
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink to={item.path} className={({ isActive }) => isActive ? "active" : ""}>
                <i className={item.icon}></i>
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Botón de Salir integrado al final del sidebar */}
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            {!collapsed && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}