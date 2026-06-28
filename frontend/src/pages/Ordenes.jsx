import { useState, useEffect } from "react";
import { getVentas, crearVenta, getClientes, getProductos } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Ordenes() {
  const { usuario } = useAuth();
  const [ventas,     setVentas]    = useState([]);
  const [clientes,   setClientes]  = useState([]);
  const [productos,  setProductos] = useState([]);
  const [cargando,   setCargando]  = useState(true);
  const [modal,      setModal]     = useState(false);
  const [error,      setError]     = useState("");
  const [exito,      setExito]     = useState("");
  const [detalle,    setDetalle]   = useState(null); // venta seleccionada para ver detalles

  // Formulario de nueva venta
  const [idCliente,  setIdCliente] = useState("");
  const [items,      setItems]     = useState([{ idProducto: "", cantidad: 1 }]);
  const [guardando,  setGuardando] = useState(false);

  useEffect(() => { cargar(); }, []);

  async function cargar() {
    setCargando(true);
    try {
      const [v, c, p] = await Promise.all([getVentas(), getClientes(), getProductos()]);
      setVentas(v || []);
      setClientes(c || []);
      setProductos(p || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  function abrirModal() {
    setIdCliente(""); setItems([{ idProducto: "", cantidad: 1 }]);
    setError(""); setExito(""); setModal(true);
  }

  function agregarItem() {
    setItems([...items, { idProducto: "", cantidad: 1 }]);
  }

  function quitarItem(i) {
    if (items.length === 1) return;
    setItems(items.filter((_, idx) => idx !== i));
  }

  function cambiarItem(i, campo, valor) {
    const copia = [...items];
    copia[i] = { ...copia[i], [campo]: valor };
    setItems(copia);
  }

  function calcularTotal() {
    return items.reduce((sum, it) => {
      const prod = productos.find(p => String(p.idProducto) === String(it.idProducto));
      if (!prod || !it.cantidad) return sum;
      return sum + (Number(prod.precioVenta) * Number(it.cantidad));
    }, 0);
  }

  async function guardarVenta(e) {
    e.preventDefault();
    setError(""); setGuardando(true);
    try {
      if (!idCliente) throw new Error("Selecciona un cliente");
      if (items.some(it => !it.idProducto)) throw new Error("Selecciona un producto en cada línea");
      if (items.some(it => Number(it.cantidad) < 1)) throw new Error("La cantidad debe ser al menos 1");

      // Obtener ID del usuario actual desde el contexto
      // El usuario logueado tiene idUsuario en el contexto (si lo guardamos)
      // Si no, usar usuario ID 1 como fallback para dev
      const idUsuario = usuario?.idUsuario || usuario?.id || 1;

      const body = {
        idCliente: Number(idCliente),
        idUsuario: Number(idUsuario),
        detalles: items.map(it => ({
          idProducto: Number(it.idProducto),
          cantidad: Number(it.cantidad),
        })),
      };

      const res = await crearVenta(body);
      setExito(`✅ Venta #${res.idVenta} registrada — Total: $${Number(res.total).toLocaleString("es-CO")}`);
      setModal(false);
      cargar();
    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  const totalNueva = calcularTotal();

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h1>Órdenes / Ventas</h1>
        <button className="btn" onClick={abrirModal}>+ Nueva Venta</button>
      </div>

      {exito && (
        <div style={{ background: "#d4edda", border: "1px solid #c3e6cb", color: "#155724", padding: "10px 16px", borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
          {exito}
        </div>
      )}
      {error && !modal && (
        <div style={{ background: "#fdf0ef", border: "1px solid #f5c6cb", color: "#721c24", padding: "10px 16px", borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
          {error}
        </div>
      )}

      {cargando ? <p style={{ color: "#888" }}>Cargando...</p> : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Vendedor</th>
              <th>Total</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {ventas.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 28, color: "#888" }}>
                No hay ventas registradas. ¡Crea la primera!
              </td></tr>
            )}
            {ventas.map(v => (
              <tr key={v.idVenta}>
                <td style={{ color: "#999" }}>#{v.idVenta}</td>
                <td>{v.fechaVenta ? new Date(v.fechaVenta).toLocaleString("es-CO") : "—"}</td>
                <td><strong>{v.cliente?.nombre || "—"}</strong></td>
                <td>{v.usuario?.nombre || "—"}</td>
                <td style={{ fontWeight: 700, color: "#27ae60" }}>
                  ${Number(v.total).toLocaleString("es-CO")}
                </td>
                <td>
                  <button className="btn" style={{ marginBottom: 0, padding: "4px 10px", fontSize: 12 }}
                    onClick={() => setDetalle(detalle?.idVenta === v.idVenta ? null : v)}>
                    {detalle?.idVenta === v.idVenta ? "▲ Cerrar" : "▼ Ver"}
                  </button>
                </td>
              </tr>
            ))}
            {detalle && (
              <tr>
                <td colSpan={6} style={{ background: "#f8fbff", padding: "16px 20px" }}>
                  <strong style={{ color: "#1b3c59", marginBottom: 8, display: "block" }}>
                    Productos en venta #{detalle.idVenta}:
                  </strong>
                  <table style={{ width: "auto", marginTop: 0, boxShadow: "none", borderRadius: 8, border: "1px solid #e0eaf4" }}>
                    <thead><tr style={{ background: "#e8f1fb" }}>
                      <th style={{ padding: "8px 14px" }}>Producto</th>
                      <th style={{ padding: "8px 14px" }}>Cantidad</th>
                      <th style={{ padding: "8px 14px" }}>Subtotal</th>
                    </tr></thead>
                    <tbody>
                      {(detalle.detalles || []).length === 0
                        ? <tr><td colSpan={3} style={{ textAlign: "center", color: "#aaa", padding: 12 }}>Sin detalle</td></tr>
                        : (detalle.detalles || []).map((d, i) => (
                          <tr key={i}>
                            <td style={{ padding: "8px 14px" }}>{d.producto}</td>
                            <td style={{ padding: "8px 14px" }}>{d.cantidad}</td>
                            <td style={{ padding: "8px 14px", color: "#27ae60", fontWeight: 600 }}>
                              ${Number(d.subtotal).toLocaleString("es-CO")}
                            </td>
                          </tr>
                        ))
                      }
                    </tbody>
                  </table>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {/* ── MODAL NUEVA VENTA ── */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
          <div style={{ background: "white", borderRadius: 14, padding: 32, width: 560, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 60px rgba(0,0,0,0.3)" }}>
            <h2 style={{ marginBottom: 20, color: "#1b3c59" }}>Nueva Venta</h2>

            {error && (
              <div style={{ background: "#fdf0ef", border: "1px solid #f5c6cb", color: "#721c24", padding: "8px 14px", borderRadius: 8, marginBottom: 14, fontSize: 13 }}>
                {error}
              </div>
            )}

            <form onSubmit={guardarVenta}>
              {/* Cliente */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: 12, color: "#666", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Cliente *
                </label>
                <select value={idCliente} onChange={e => setIdCliente(e.target.value)} required
                  style={{ width: "100%", padding: "10px 12px", borderRadius: 9, border: "1px solid #ddd", fontSize: 14 }}>
                  <option value="">— Seleccionar cliente —</option>
                  {clientes.map(c => (
                    <option key={c.idCliente} value={c.idCliente}>{c.nombre} {c.cedula ? `(${c.cedula})` : ""}</option>
                  ))}
                </select>
                {clientes.length === 0 && (
                  <p style={{ fontSize: 12, color: "#e67e22", marginTop: 4 }}>⚠️ No hay clientes. <a href="/app/clientes" style={{ color: "#e67e22" }}>Crear uno primero.</a></p>
                )}
              </div>

              {/* Líneas de productos */}
              <div style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <label style={{ fontSize: 12, color: "#666", textTransform: "uppercase", letterSpacing: "0.5px" }}>Productos *</label>
                  <button type="button" onClick={agregarItem}
                    style={{ fontSize: 12, color: "#1e90ff", background: "none", border: "1px solid #1e90ff", borderRadius: 6, padding: "3px 10px", cursor: "pointer" }}>
                    + Agregar línea
                  </button>
                </div>

                {items.map((it, i) => {
                  const prod = productos.find(p => String(p.idProducto) === String(it.idProducto));
                  const subtotal = prod ? Number(prod.precioVenta) * Number(it.cantidad || 0) : 0;
                  return (
                    <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 80px 100px 36px", gap: 8, marginBottom: 8, alignItems: "center" }}>
                      <select value={it.idProducto} onChange={e => cambiarItem(i, "idProducto", e.target.value)}
                        style={{ padding: "9px 10px", borderRadius: 8, border: "1px solid #ddd", fontSize: 13 }}>
                        <option value="">— Producto —</option>
                        {productos.map(p => (
                          <option key={p.idProducto} value={p.idProducto} disabled={p.stock === 0}>
                            {p.nombre} {p.stock === 0 ? "(sin stock)" : `(${p.stock})`}
                          </option>
                        ))}
                      </select>
                      <input type="number" min={1} max={prod?.stock || 999} value={it.cantidad}
                        onChange={e => cambiarItem(i, "cantidad", e.target.value)}
                        style={{ padding: "9px 10px", borderRadius: 8, border: "1px solid #ddd", fontSize: 13, textAlign: "center" }} />
                      <div style={{ fontSize: 13, color: "#27ae60", fontWeight: 600, textAlign: "right", padding: "0 4px" }}>
                        {subtotal > 0 ? `$${subtotal.toLocaleString("es-CO")}` : "—"}
                      </div>
                      <button type="button" onClick={() => quitarItem(i)}
                        style={{ background: items.length === 1 ? "#eee" : "#fdecea", border: "none", borderRadius: 8, color: items.length === 1 ? "#ccc" : "#e74c3c", cursor: items.length === 1 ? "default" : "pointer", width: 36, height: 36, fontSize: 16 }}>
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Total */}
              <div style={{ background: "#f0f7ff", border: "1px solid #c8dff8", borderRadius: 10, padding: "14px 18px", marginTop: 16, marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 14, color: "#555" }}>Total a cobrar:</span>
                <span style={{ fontSize: 22, fontWeight: 800, color: "#1b3c59" }}>
                  ${totalNueva.toLocaleString("es-CO")}
                </span>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn" style={{ flex: 2, marginBottom: 0 }} disabled={guardando}>
                  {guardando ? "Registrando..." : "✅ Registrar Venta"}
                </button>
                <button type="button" onClick={() => { setModal(false); setError(""); }}
                  style={{ flex: 1, padding: "9px 16px", borderRadius: 9, border: "1px solid #ddd", background: "white", cursor: "pointer" }}>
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
