package com.inventa.backend.controller;

import com.inventa.backend.model.*;
import com.inventa.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ventas")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:5173"})
public class VentaController {

    @Autowired private VentaRepository        ventaRepo;
    @Autowired private ClienteRepository      clienteRepo;
    @Autowired private UsuarioRepository      usuarioRepo;
    @Autowired private ProductoRepository     productoRepo;
    @Autowired private DetalleVentaRepository detalleVentaRepo;

    @GetMapping
    public List<Map<String,Object>> listar() {
        return ventaRepo.findAll().stream().map(v -> {
            Map<String,Object> m = new LinkedHashMap<>();
            m.put("idVenta",    v.getIdVenta());
            m.put("fechaVenta", v.getFechaVenta());
            m.put("total",      v.getTotal());
            m.put("cliente",    v.getCliente()  != null
                    ? Map.of("nombre", v.getCliente().getNombre(), "cedula", v.getCliente().getCedula() != null ? v.getCliente().getCedula() : "")
                    : null);
            m.put("usuario",    v.getUsuario()  != null
                    ? Map.of("nombre", v.getUsuario().getNombre())
                    : null);
            // Include detail lines so the front-end can show them
            List<Map<String,Object>> detalles = v.getDetalles() != null
                ? v.getDetalles().stream().map(d -> {
                    Map<String,Object> dm = new LinkedHashMap<>();
                    dm.put("idDetalle",   d.getIdDetalle());
                    dm.put("producto",    d.getProducto() != null ? d.getProducto().getNombre() : "");
                    dm.put("cantidad",    d.getCantidad());
                    dm.put("subtotal",    d.getSubtotal());
                    return dm;
                }).collect(Collectors.toList())
                : List.of();
            m.put("detalles", detalles);
            return m;
        }).collect(Collectors.toList());
    }

    @PostMapping
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> crear(@RequestBody Map<String,Object> body) {
        // Safe integer parsing from JSON (Jackson may give Integer or Long)
        Integer idCliente = body.get("idCliente") != null
                ? ((Number) body.get("idCliente")).intValue() : null;
        Integer idUsuario = body.get("idUsuario") != null
                ? ((Number) body.get("idUsuario")).intValue() : null;

        if (idCliente == null) return ResponseEntity.badRequest().body(Map.of("error","Se requiere un cliente"));
        if (idUsuario == null) return ResponseEntity.badRequest().body(Map.of("error","Se requiere un usuario"));

        Optional<Cliente> cliente = clienteRepo.findById(idCliente);
        Optional<Usuario> usuario = usuarioRepo.findById(idUsuario);
        if (cliente.isEmpty()) return ResponseEntity.badRequest().body(Map.of("error","Cliente no encontrado"));
        if (usuario.isEmpty()) return ResponseEntity.badRequest().body(Map.of("error","Usuario no encontrado"));

        List<Map<String,Object>> items = (List<Map<String,Object>>) body.get("detalles");
        if (items == null || items.isEmpty())
            return ResponseEntity.badRequest().body(Map.of("error","Debe incluir al menos un producto"));

        BigDecimal total = BigDecimal.ZERO;
        List<DetalleVenta> detalles = new ArrayList<>();

        for (Map<String,Object> item : items) {
            Integer idProd   = ((Number) item.get("idProducto")).intValue();
            Integer cantidad = ((Number) item.get("cantidad")).intValue();
            if (cantidad <= 0) return ResponseEntity.badRequest().body(Map.of("error","La cantidad debe ser mayor a 0"));

            Producto prod = productoRepo.findById(idProd)
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + idProd));

            if (prod.getStock() < cantidad)
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Stock insuficiente: " + prod.getNombre()
                                + " (disponible: " + prod.getStock() + ")"));

            prod.setStock(prod.getStock() - cantidad);
            productoRepo.save(prod);

            DetalleVenta d = new DetalleVenta();
            d.setProducto(prod);
            d.setCantidad(cantidad);
            BigDecimal sub = prod.getPrecioVenta().multiply(BigDecimal.valueOf(cantidad));
            d.setSubtotal(sub);
            total = total.add(sub);
            detalles.add(d);
        }

        Venta venta = new Venta();
        venta.setFechaVenta(LocalDateTime.now());
        venta.setCliente(cliente.get());
        venta.setUsuario(usuario.get());
        venta.setTotal(total);

        Venta guardada = ventaRepo.save(venta);
        detalles.forEach(d -> { d.setVenta(guardada); detalleVentaRepo.save(d); });

        return ResponseEntity.ok(Map.of(
                "idVenta", guardada.getIdVenta(),
                "total",   guardada.getTotal(),
                "mensaje", "Venta registrada exitosamente"
        ));
    }
}
