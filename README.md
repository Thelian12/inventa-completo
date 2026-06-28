# 📦 Inventa — Sistema de Gestión de Inventario

Sistema full-stack para gestión de inventario: productos, clientes, proveedores, ventas y reportes.

## 🏗️ Stack
- **Frontend**: React 18 + Vite + Tailwind CSS · Puerto `3000`
- **Backend**: Spring Boot 3.2 + Hibernate + JWT · Puerto `8080`
- **Base de datos**: MySQL 8.x · Schema `inventa`

## 🚀 Opción A — Desarrollo local

### 1. Base de datos
```bash
mysql -u root -p
CREATE DATABASE inventa CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
exit
mysql -u root -p inventa < inventa.sql
```

### 2. Backend
```bash
cd backend
# Edita src/main/resources/application.properties si tu clave MySQL es diferente
mvn spring-boot:run
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# Abre: http://localhost:3000
```

**Credenciales:** usuario: `admin` / contraseña: `admin123`

---

## 🐳 Opción B — Docker (recomendado)

```bash
# Desde la raíz del proyecto:
docker compose up -d --build

# Ver estado:
docker compose ps

# Detener:
docker compose down
```

La app queda disponible en `http://localhost`

---

## 🗂️ Estructura de la BD (`inventa`)

| Tabla | Descripción |
|-------|------------|
| `usuario` | Usuarios del sistema (admin/vendedor/bodega) |
| `categoria` | Categorías de productos |
| `proveedor` | Proveedores |
| `producto` | Catálogo de productos con stock |
| `cliente` | Clientes registrados |
| `venta` + `detalle_venta` | Órdenes de venta |
| `compra` + `detalle_compra` | Órdenes de compra |

## 🧪 Verificar servicios
```bash
# MySQL
systemctl status mysql
mysql -u root -p -e "USE inventa; SHOW TABLES;"

# Apache
systemctl status apache2
curl -I http://localhost

# Docker
docker compose ps
docker compose logs --follow
```
