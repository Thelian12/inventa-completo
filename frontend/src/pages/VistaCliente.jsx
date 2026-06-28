import { useEffect, useState } from "react";
import { getProductos, getCategorias } from "../services/api";

export default function VistaCliente() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [filtro, setFiltro] = useState("todos");

  useEffect(() => {
    async function fetchData() {
      const prods = await getProductos();
      const cats = await getCategorias();
      setProductos(prods);
      setCategorias(cats);
    }
    fetchData();
  }, []);

  // Lógica de filtrado
  const productosFiltrados = filtro === "todos" 
    ? productos 
    : productos.filter(p => p.id_categoria == filtro);

  return (
    <div style={{ padding: "30px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
        <h1>Catálogo INVENTA</h1>
        
        <select onChange={(e) => setFiltro(e.target.value)} style={{ padding: "8px", borderRadius: "5px" }}>
          <option value="todos">Todas las categorías</option>
          {categorias.map(c => (
            <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>
          ))}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px" }}>
        {productosFiltrados.map((p) => (
          <div key={p.id_producto} style={{ border: "1px solid #ddd", borderRadius: "12px", padding: "20px" }}>
            <h3>{p.nombre}</h3>
            <p style={{ color: "#27ae60", fontWeight: "bold" }}>${p.precio_venta}</p>
            <button style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "none", background: "#1b3c59", color: "white" }}>
              Solicitar Pedido
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}