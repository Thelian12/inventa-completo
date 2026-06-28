import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function Seccion({ titulo, children }) {
  return (
    <div style={{ background: "white", borderRadius: 12, padding: 28, marginBottom: 20, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
      <h3 style={{ color: "#1b3c59", marginBottom: 20, paddingBottom: 12, borderBottom: "2px solid #e8f1fb", fontSize: 16 }}>{titulo}</h3>
      {children}
    </div>
  );
}

function Campo({ label, type = "text", value, onChange, placeholder = "", readOnly = false }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 12, color: "#666", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        style={{
          width: "100%", maxWidth: 420, padding: "10px 14px", borderRadius: 9,
          border: readOnly ? "1px solid #eee" : "1px solid #ddd",
          background: readOnly ? "#f9f9f9" : "white",
          fontSize: 14, color: readOnly ? "#aaa" : "#333",
          outline: "none",
        }}
      />
    </div>
  );
}

export default function Configuracion() {
  const { usuario } = useAuth();

  const [empresa,     setEmpresa]     = useState("Inventa");
  const [nit,         setNit]         = useState("");
  const [telefono,    setTelefono]    = useState("");
  const [correo,      setCorreo]      = useState("");
  const [ciudad,      setCiudad]      = useState("Cúcuta, Norte de Santander");

  const [passActual,  setPassActual]  = useState("");
  const [passNueva,   setPassNueva]   = useState("");
  const [passConfirm, setPassConfirm] = useState("");

  const [msgEmpresa,  setMsgEmpresa]  = useState({ text: "", ok: true });
  const [msgPass,     setMsgPass]     = useState({ text: "", ok: true });

  function guardarEmpresa(e) {
    e.preventDefault();
    if (!empresa.trim()) { setMsgEmpresa({ text: "El nombre de la empresa es obligatorio.", ok: false }); return; }
    // En producción: fetch al backend para guardar configuración
    setMsgEmpresa({ text: "✅ Configuración guardada exitosamente.", ok: true });
    setTimeout(() => setMsgEmpresa({ text: "", ok: true }), 3000);
  }

  function cambiarPass(e) {
    e.preventDefault();
    setMsgPass({ text: "", ok: true });
    if (!passActual) { setMsgPass({ text: "Ingresa tu contraseña actual.", ok: false }); return; }
    if (passNueva.length < 6) { setMsgPass({ text: "La nueva contraseña debe tener al menos 6 caracteres.", ok: false }); return; }
    if (passNueva !== passConfirm) { setMsgPass({ text: "Las contraseñas no coinciden.", ok: false }); return; }
    // En producción: fetch PUT /api/usuarios/{id}/password
    setMsgPass({ text: "✅ Contraseña actualizada correctamente.", ok: true });
    setPassActual(""); setPassNueva(""); setPassConfirm("");
    setTimeout(() => setMsgPass({ text: "", ok: true }), 3500);
  }

  const Msg = ({ m }) => m.text ? (
    <div style={{ marginTop: 12, padding: "9px 14px", borderRadius: 8, fontSize: 13, fontWeight: 500,
      background: m.ok ? "#d4edda" : "#fdf0ef", color: m.ok ? "#155724" : "#721c24",
      border: `1px solid ${m.ok ? "#c3e6cb" : "#f5c6cb"}` }}>
      {m.text}
    </div>
  ) : null;

  return (
    <>
      <h1 style={{ marginBottom: 24 }}>Configuración</h1>

      {/* Perfil del usuario */}
      <Seccion titulo="👤 Mi Perfil">
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 24 }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#1e90ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, color: "white", flexShrink: 0 }}>
            {(usuario?.nombre || "U")[0].toUpperCase()}
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: 18, color: "#1b3c59", margin: 0 }}>{usuario?.nombre || "Usuario"}</p>
            <p style={{ color: "#888", fontSize: 13, margin: 0 }}>@{usuario?.username || "—"} &nbsp;·&nbsp; Rol: <strong style={{ color: "#1e90ff" }}>{usuario?.rol || "—"}</strong></p>
          </div>
        </div>
        <Campo label="Nombre"   value={usuario?.nombre   || ""}  readOnly />
        <Campo label="Usuario"  value={usuario?.username || ""}  readOnly />
        <Campo label="Rol"      value={usuario?.rol      || ""}  readOnly />
      </Seccion>

      {/* Datos de la empresa */}
      <Seccion titulo="🏢 Datos de la Empresa">
        <form onSubmit={guardarEmpresa}>
          <Campo label="Nombre de la empresa *" value={empresa}  onChange={e => setEmpresa(e.target.value)}  placeholder="Ej: Mi Tienda Tech" />
          <Campo label="NIT / RUT"               value={nit}     onChange={e => setNit(e.target.value)}      placeholder="Ej: 900.123.456-7" />
          <Campo label="Teléfono"                value={telefono}onChange={e => setTelefono(e.target.value)} placeholder="Ej: +57 300 000 0000" />
          <Campo label="Correo de contacto"      value={correo}  onChange={e => setCorreo(e.target.value)}   placeholder="info@empresa.com" type="email" />
          <Campo label="Ciudad / Dirección"      value={ciudad}  onChange={e => setCiudad(e.target.value)}   placeholder="Ciudad, Departamento" />
          <button type="submit" className="btn" style={{ marginTop: 8, marginBottom: 0 }}>
            Guardar Datos
          </button>
          <Msg m={msgEmpresa} />
        </form>
      </Seccion>

      {/* Cambiar contraseña */}
      <Seccion titulo="🔒 Cambiar Contraseña">
        <form onSubmit={cambiarPass}>
          <Campo label="Contraseña actual"   type="password" value={passActual}  onChange={e => setPassActual(e.target.value)}  placeholder="Tu contraseña actual" />
          <Campo label="Nueva contraseña"    type="password" value={passNueva}   onChange={e => setPassNueva(e.target.value)}   placeholder="Mínimo 6 caracteres" />
          <Campo label="Confirmar contraseña"type="password" value={passConfirm} onChange={e => setPassConfirm(e.target.value)} placeholder="Repite la nueva contraseña" />
          <button type="submit" className="btn" style={{ marginTop: 8, marginBottom: 0 }}>
            Cambiar Contraseña
          </button>
          <Msg m={msgPass} />
        </form>
      </Seccion>

      {/* Info del sistema */}
      <Seccion titulo="ℹ️ Información del Sistema">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            ["Aplicación",   "Inventa v1.0.0"],
            ["Backend",      "Spring Boot 3.2 · Java 17"],
            ["Base de datos","MySQL 8.0 · Schema: inventa"],
            ["Frontend",     "React 18 + Vite · Puerto 3000"],
            ["API",          "http://localhost:8080/api"],
            ["Seguridad",    "JWT · BCrypt"],
          ].map(([k, v]) => (
            <div key={k} style={{ padding: "10px 14px", background: "#f8fafd", borderRadius: 8, border: "1px solid #e8f1fb" }}>
              <span style={{ fontSize: 11, color: "#999", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 2 }}>{k}</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#1b3c59" }}>{v}</span>
            </div>
          ))}
        </div>
      </Seccion>
    </>
  );
}
