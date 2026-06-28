// --- DATOS SIMULADOS ---
let mockProductos = [{ id_producto: 1, nombre: "Laptop Lenovo", precio_venta: 890.00, stock: 10, id_categoria: 1 }];
let mockClientes = [{ id_cliente: 1, nombre: "Juan Perez", cedula: "123456" }];
let mockProveedores = [{ idProveedor: 1, nombre: "Proveedor General", telefono: "000", correo: "a@a.com", direccion: "Calle 1" }];
let mockCategorias = [{ id_categoria: 1, nombre: "Electrónica" }, { id_categoria: 2, nombre: "Accesorios" }];
let mockVentas = [];

// --- LOGIN ---
export const login = async (u, p) => {
  if (u === "admin" && p === "admin123") return { token: "t-admin", username: "admin", rol: "admin" };
  if (u === "cliente" && p === "123") return { token: "t-cliente", username: "cliente", rol: "cliente" };
  throw new Error("Credenciales incorrectas");
};

// --- PRODUCTOS ---
export const getProductos = async () => [...mockProductos];
export const crearProducto = async (d) => { mockProductos.push({ ...d, id_producto: Date.now() }); return { success: true }; };
export const editarProducto = async (id, d) => { mockProductos = mockProductos.map(p => p.id_producto == id ? { ...p, ...d } : p); };
export const borrarProducto = async (id) => { mockProductos = mockProductos.filter(p => p.id_producto != id); };

// --- CLIENTES ---
export const getClientes = async () => [...mockClientes];
export const crearCliente = async (d) => { mockClientes.push({ ...d, id_cliente: Date.now() }); return { success: true }; };
export const editarCliente = async (id, d) => { mockClientes = mockClientes.map(c => c.id_cliente == id ? { ...c, ...d } : c); };
export const borrarCliente = async (id) => { mockClientes = mockClientes.filter(c => c.id_cliente != id); };

// --- PROVEEDORES ---
export const getProveedores = async () => [...mockProveedores];
export const crearProveedor = async (d) => { mockProveedores.push({ ...d, idProveedor: Date.now() }); return { success: true }; };
export const editarProveedor = async (id, d) => { mockProveedores = mockProveedores.map(p => p.idProveedor == id ? { ...p, ...d } : p); };
export const borrarProveedor = async (id) => { mockProveedores = mockProveedores.filter(p => p.idProveedor != id); };

// --- CATEGORÍAS Y VENTAS ---
export const getCategorias = async () => [...mockCategorias];
export const getVentas = async () => [...mockVentas];
export const crearVenta = async (d) => { mockVentas.push({ ...d, id: Date.now() }); return { success: true }; };