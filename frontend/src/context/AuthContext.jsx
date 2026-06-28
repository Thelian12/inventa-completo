import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const saved = localStorage.getItem("usuario");
    try { return saved ? JSON.parse(saved) : null; }
    catch { return null; }
  });

  function login(datos) {
    // datos viene del backend: { token, nombre, username, rol }
    // El idUsuario lo necesitamos para crear ventas; lo buscamos o usamos 1 por defecto
    const payload = {
      ...datos,
      // Decodificar el JWT para extraer idUsuario si viene en el payload
      idUsuario: extraerIdDeToken(datos.token) || 1,
    };
    localStorage.setItem("usuario", JSON.stringify(payload));
    if (datos.token) localStorage.setItem("token", datos.token);
    setUsuario(payload);
  }

  function logout() {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Decodifica el payload JWT sin librería externa (no verifica firma, solo lee datos)
function extraerIdDeToken(token) {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.id || payload.idUsuario || null;
  } catch {
    return null;
  }
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
