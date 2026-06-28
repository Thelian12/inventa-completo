import { useState, useEffect } from "react";
import { getProveedores, crearProveedor, editarProveedor, borrarProveedor } from "../services/api";

const EMPTY = { nombre: "", telefono: "", correo: "", direccion: "" };

export default function Proveedores() {
  const [proveedores, setProveedores] = useState([]);
  const [modal,       setModal]       = useState(false);
  const [form,        setForm]        = useState(EMPTY);
  const [editId,      setEditId]      = useState(null);
  const [cargando,    setCargando]    = useState(true);
  const [error,       setError]       = useState("");

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    setCargando(true);
    setError("");
    try {
      const d = await getProveedores();
      setProveedores(d || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  function abrirCrear() { setForm(EMPTY); setEditId(null); setModal(true); }
  function abrirEditar(p) {
    setForm({ nombre: p.nombre, telefono: p.telefono || "", correo: p.correo || "", direccion: p.direccion || "" });
    setEditId(p.idProveedor);
    setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setError("");
    try {
      if (editId) {
        await editarProveedor(editId, form);
      } else {
        await crearProveedor(form);
      }
      setModal(false);
      cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  async function eliminar(id, nombre) {
    if (!window.confirm(`¿Eliminar el proveedor "${nombre}"?`)) return;
    try {
      await borrarProveedor(id);
      cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1>Proveedores</h1>
        <button className="btn" onClick={abrirCrear}>+ Nuevo Proveedor</button>
      </div>

      {error && <p style={{ color: "#e74c3c", marginBottom: 12, padding: "8px 14px", background: "#fdf0ef", borderRadius: 8, border: "1px solid #f5c6cb" }}>{error}</p>}

      {cargando ? (
        <p style={{ color: "#888" }}>Cargando...</p>
      ) : proveedores.length === 0 ? (
        <p style={{ color: "#888", marginTop: 20 }}>Sin proveedores registrados.</p>
      ) : (
        <div className="supplier-grid">
          {proveedores.map(p => (
            <div className="supplier-card" key={p.idProveedor}>
              <h3 style={{ color: "#1b3c59", marginBottom: 10 }}>{p.nombre}</h3>
              {p.telefono  && <p style={{ marginBottom: 4 }}>📞 {p.telefono}</p>}
              {p.correo    && <p style={{ marginBottom: 4 }}>📧 {p.correo}</p>}
              {p.direccion && <p style={{ marginBottom: 10 }}>📍 {p.direccion}</p>}
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn" style={{ flex: 1, marginBottom: 0, padding: "6px 10px", fontSize: 13 }}
                  onClick={() => abrirEditar(p)}>✏️ Editar</button>
                <button className="btn" style={{ flex: 1, marginBottom: 0, background: "#e74c3c", padding: "6px 10px", fontSize: 13 }}
                  onClick={() => eliminar(p.idProveedor, p.nombre)}>🗑️ Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
          <div style={{ background: "white", borderRadius: 12, padding: 32, width: 440, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <h2 style={{ marginBottom: 20, color: "#1b3c59" }}>{editId ? "Editar Proveedor" : "Nuevo Proveedor"}</h2>
            {error && <p style={{ color: "#e74c3c", marginBottom: 12, fontSize: 13 }}>{error}</p>}
            <form onSubmit={guardar}>
              {[["nombre","Nombre *","text"],["telefono","Teléfono","text"],["correo","Correo","email"],["direccion","Dirección","text"]].map(([k, l, t]) => (
                <div key={k} style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 12, color: "#666", marginBottom: 4 }}>{l}</label>
                  <input type={t} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })}
                    required={k === "nombre"}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14 }} />
                </div>
              ))}
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button type="submit" className="btn" style={{ flex: 1, marginBottom: 0 }}>
                  {editId ? "Guardar Cambios" : "Crear"}
                </button>
                <button type="button" onClick={() => { setModal(false); setError(""); }}
                  style={{ flex: 1, padding: "8px 16px", borderRadius: 8, border: "1px solid #ddd", background: "white", cursor: "pointer" }}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
