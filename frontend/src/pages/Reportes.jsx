import { useState, useEffect } from "react";
import { getProductos, getVentas, getClientes, getProveedores } from "../services/api";

function BarChart({ data, colorFn }) {
  const max = Math.max(...data.map(d => d.valor), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 12, padding: "12px 0", minHeight: 140 }}>
      {data.map((d, i) => {
        const pct = Math.max((d.valor / max) * 100, d.valor > 0 ? 6 : 0);
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: colorFn(i) }}>{d.valor}</span>
            <div style={{ width: "100%", background: "#f0f4f8", borderRadius: "6px 6px 0 0", position: "relative", height: 100 }}>
              <div style={{
                position: "absolute", bottom: 0, left: 0, right: 0, borderRadius: "6px 6px 0 0",
                height: `${pct}%`, background: colorFn(i),
                transition: "height 0.6s ease", minHeight: d.valor > 0 ? 8 : 0
              }} />
            </div>
            <span style={{ fontSize: 11, color: "#777", textAlign: "center", lineHeight: 1.3, maxWidth: 70 }}>{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

const COLORS = ["#1e90ff","#2ecc71","#e67e22","#9b59b6","#e74c3c","#1abc9c","#f39c12","#3498db"];
const colorAt = i => COLORS[i % COLORS.length];

export default function Reportes() {
  const [productos,   setProductos]  = useState([]);
  const [ventas,      setVentas]     = useState([]);
  const [clientes,    setClientes]   = useState([]);
  const [proveedores, setProveedores]= useState([]);
  const [cargando,    setCargando]   = useState(true);
  const [error,       setError]      = useState("");

  useEffect(() => {
    Promise.all([getProductos(), getVentas(), getClientes(), getProveedores()])
      .then(([p, v, c, pr]) => {
        setProductos(p || []);
        setVentas(v || []);
        setClientes(c || []);
        setProveedores(pr || []);
      })
      .catch(e => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <><h1>Reportes</h1><p style={{ color: "#888", marginTop: 16 }}>Cargando datos...</p></>;
  if (error)    return <><h1>Reportes</h1><p style={{ color: "red", marginTop: 16 }}>{error}</p></>;

  // ── Derivados ──────────────────────────────────────────────
  const totalProductos   = productos.length;
  const totalVentas      = ventas.reduce((s, v) => s + Number(v.total || 0), 0);
  const totalStock       = productos.reduce((s, p) => s + Number(p.stock || 0), 0);
  const agotados         = productos.filter(p => p.stock === 0);
  const stockBajo        = productos.filter(p => p.stock > 0 && p.stock <= 10);

  // Categorías → conteo
  const catCount = {};
  productos.forEach(p => {
    const c = p.categoria || "Sin categoría";
    catCount[c] = (catCount[c] || 0) + 1;
  });
  const catData = Object.entries(catCount)
    .sort((a, b) => b[1] - a[1])
    .map(([label, valor]) => ({ label, valor }));

  // Ventas por mes (últimos 6 meses)
  const mesData = (() => {
    const now = new Date();
    const meses = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      meses.push({
        label: d.toLocaleDateString("es-CO", { month: "short", year: "2-digit" }),
        mes: d.getMonth(),
        anio: d.getFullYear(),
        valor: 0,
      });
    }
    ventas.forEach(v => {
      if (!v.fechaVenta) return;
      const d = new Date(v.fechaVenta);
      const m = meses.find(x => x.mes === d.getMonth() && x.anio === d.getFullYear());
      if (m) m.valor += Number(v.total || 0);
    });
    return meses.map(m => ({ ...m, valor: Math.round(m.valor) }));
  })();

  // Top 5 productos más caros
  const topPrecio = [...productos]
    .sort((a, b) => Number(b.precioVenta) - Number(a.precioVenta))
    .slice(0, 5);

  const card = (label, valor, color, icon) => (
    <div key={label} style={{ background: "white", borderRadius: 12, padding: "20px 24px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", borderLeft: `5px solid ${color}` }}>
      <div style={{ fontSize: 22, marginBottom: 6 }}>{icon}</div>
      <p style={{ fontSize: 13, color: "#888", marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: 24, fontWeight: 800, color }}>{valor}</p>
    </div>
  );

  return (
    <>
      <h1 style={{ marginBottom: 24 }}>Reportes</h1>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 16, marginBottom: 28 }}>
        {card("Total Productos",    totalProductos,                              "#1e90ff", "📦")}
        {card("Total en Stock",     totalStock,                                  "#2ecc71", "🏷️")}
        {card("Ventas Registradas", ventas.length,                               "#9b59b6", "🛒")}
        {card("Ingresos Totales",   `$${totalVentas.toLocaleString("es-CO")}`,  "#27ae60", "💰")}
        {card("Clientes",           clientes.length,                             "#e67e22", "👥")}
        {card("Proveedores",        proveedores.length,                          "#e74c3c", "🚚")}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {/* Productos por categoría */}
        <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          <h3 style={{ color: "#1b3c59", marginBottom: 4, fontSize: 16 }}>Productos por Categoría</h3>
          <p style={{ color: "#aaa", fontSize: 13, marginBottom: 0 }}>{totalProductos} productos en {catData.length} categorías</p>
          {catData.length === 0
            ? <p style={{ color: "#ccc", marginTop: 20 }}>Sin datos</p>
            : <BarChart data={catData} colorFn={colorAt} />
          }
        </div>

        {/* Ventas por mes */}
        <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          <h3 style={{ color: "#1b3c59", marginBottom: 4, fontSize: 16 }}>Ingresos Últimos 6 Meses</h3>
          <p style={{ color: "#aaa", fontSize: 13, marginBottom: 0 }}>
            Total: ${totalVentas.toLocaleString("es-CO")}
          </p>
          <BarChart data={mesData} colorFn={() => "#2ecc71"} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Alertas de stock */}
        <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          <h3 style={{ color: "#1b3c59", marginBottom: 16, fontSize: 16 }}>⚠️ Alertas de Inventario</h3>
          {agotados.length === 0 && stockBajo.length === 0
            ? <p style={{ color: "#2ecc71", fontWeight: 600 }}>✅ Todo el stock está en buen nivel.</p>
            : <>
              {agotados.map(p => (
                <div key={p.idProducto} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #f5f5f5", fontSize: 14 }}>
                  <span>{p.nombre}</span>
                  <span style={{ color: "#e74c3c", fontWeight: 700 }}>AGOTADO</span>
                </div>
              ))}
              {stockBajo.map(p => (
                <div key={p.idProducto} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #f5f5f5", fontSize: 14 }}>
                  <span>{p.nombre}</span>
                  <span style={{ color: "#e67e22", fontWeight: 700 }}>Stock bajo: {p.stock}</span>
                </div>
              ))}
            </>
          }
        </div>

        {/* Top productos por precio */}
        <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          <h3 style={{ color: "#1b3c59", marginBottom: 16, fontSize: 16 }}>💎 Top Productos por Precio de Venta</h3>
          {topPrecio.length === 0
            ? <p style={{ color: "#ccc" }}>Sin productos</p>
            : topPrecio.map((p, i) => (
              <div key={p.idProducto} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f5f5f5", fontSize: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: colorAt(i), display: "inline-flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 11, fontWeight: 700 }}>{i + 1}</span>
                  <span style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.nombre}</span>
                </div>
                <span style={{ fontWeight: 700, color: "#27ae60" }}>${Number(p.precioVenta).toLocaleString("es-CO")}</span>
              </div>
            ))
          }
        </div>
      </div>
    </>
  );
}
