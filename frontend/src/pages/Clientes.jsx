import { useState, useEffect } from "react";
import { getClientes, crearCliente, editarCliente, borrarCliente } from "../services/api";

const EMPTY = { nombre: "", cedula: "", telefono: "", correo: "", direccion: "" };

export default function Clientes() {
  const [clientes,  setClientes]  = useState([]);
  const [modal,     setModal]     = useState(false);
  const [form,      setForm]      = useState(EMPTY);
  const [editId,    setEditId]    = useState(null);
  const [buscar,    setBuscar]    = useState("");
  const [cargando,  setCargando]  = useState(true);
  const [error,     setError]     = useState("");

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    setCargando(true); setError("");
    try { setClientes((await getClientes()) || []); }
    catch (e) { setError(e.message); }
    finally { setCargando(false); }
  }

  function abrirCrear() { setForm(EMPTY); setEditId(null); setError(""); setModal(true); }
  function abrirEditar(c) {
    setForm({ nombre: c.nombre, cedula: c.cedula || "", telefono: c.telefono || "", correo: c.correo || "", direccion: c.direccion || "" });
    setEditId(c.idCliente); setError(""); setModal(true);
  }

  async function guardar(e) {
    e.preventDefault(); setError("");
    try {
      if (editId) await editarCliente(editId, form);
      else await crearCliente(form);
      setModal(false); cargar();
    } catch (e) { setError(e.message); }
  }

  async function eliminar(id, nombre) {
    if (!window.confirm(`¿Eliminar al cliente "${nombre}"? Esta acción no se puede deshacer.`)) return;
    try { await borrarCliente(id); cargar(); }
    catch (e) { setError(e.message); }
  }

  const filtrados = clientes.filter(c =>
    c.nombre.toLowerCase().includes(buscar.toLowerCase()) ||
    (c.cedula || "").includes(buscar) ||
    (c.correo || "").toLowerCase().includes(buscar.toLowerCase())
  );

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1>Clientes</h1>
        <button className="btn" onClick={abrirCrear}>+ Nuevo Cliente</button>
      </div>

      <input type="text" placeholder="🔍 Buscar por nombre, cédula o correo..."
        value={buscar} onChange={e => setBuscar(e.target.value)}
        style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #ddd", width: 340, marginBottom: 16, fontSize: 14 }} />

      {error && <p style={{ color: "#e74c3c", marginBottom: 12, padding: "8px 14px", background: "#fdf0ef", borderRadius: 8 }}>{error}</p>}

      {cargando ? <p style={{ color: "#888" }}>Cargando...</p> : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre</th>
              <th>Cédula</th>
              <th>Teléfono</th>
              <th>Correo</th>
              <th>Dirección</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 28, color: "#888" }}>
                {buscar ? "No hay clientes que coincidan con la búsqueda." : "Sin clientes registrados."}
              </td></tr>
            )}
            {filtrados.map(c => (
              <tr key={c.idCliente}>
                <td style={{ color: "#999", fontSize: 13 }}>{c.idCliente}</td>
                <td><strong>{c.nombre}</strong></td>
                <td>{c.cedula || <span style={{ color: "#ccc" }}>—</span>}</td>
                <td>{c.telefono || <span style={{ color: "#ccc" }}>—</span>}</td>
                <td>{c.correo || <span style={{ color: "#ccc" }}>—</span>}</td>
                <td style={{ fontSize: 13 }}>{c.direccion || <span style={{ color: "#ccc" }}>—</span>}</td>
                <td>
                  <button className="btn" style={{ marginBottom: 0, marginRight: 6, padding: "4px 10px", fontSize: 12 }}
                    onClick={() => abrirEditar(c)}>✏️</button>
                  <button className="btn" style={{ marginBottom: 0, background: "#e74c3c", padding: "4px 10px", fontSize: 12 }}
                    onClick={() => eliminar(c.idCliente, c.nombre)}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
          <div style={{ background: "white", borderRadius: 12, padding: 32, width: 460, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <h2 style={{ marginBottom: 20, color: "#1b3c59" }}>{editId ? "Editar Cliente" : "Nuevo Cliente"}</h2>
            {error && <p style={{ color: "#e74c3c", marginBottom: 12, fontSize: 13, background: "#fdf0ef", padding: "8px 12px", borderRadius: 6 }}>{error}</p>}
            <form onSubmit={guardar}>
              {[
                ["nombre",    "Nombre completo *", "text"],
                ["cedula",    "Cédula / NIT",       "text"],
                ["telefono",  "Teléfono",           "tel"],
                ["correo",    "Correo electrónico", "email"],
                ["direccion", "Dirección",          "text"],
              ].map(([k, l, t]) => (
                <div key={k} style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 12, color: "#666", marginBottom: 4 }}>{l}</label>
                  <input type={t} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })}
                    required={k === "nombre"}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14 }} />
                </div>
              ))}
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button type="submit" className="btn" style={{ flex: 1, marginBottom: 0 }}>
                  {editId ? "Guardar Cambios" : "Crear Cliente"}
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
