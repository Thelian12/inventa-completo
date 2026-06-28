package com.inventa.backend.controller;

import com.inventa.backend.model.Cliente;
import com.inventa.backend.repository.ClienteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:5173"})
public class ClienteController {

    @Autowired private ClienteRepository repo;

    @GetMapping
    public List<Cliente> listar() {
        return repo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Cliente> obtener(@PathVariable Integer id) {
        return repo.findById(id).map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> crear(@RequestBody Cliente obj) {
        // Verificar cédula duplicada
        if (obj.getCedula() != null && !obj.getCedula().isBlank()) {
            if (repo.findAll().stream().anyMatch(c ->
                    obj.getCedula().equals(c.getCedula()))) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Ya existe un cliente con esa cédula"));
            }
        }
        return ResponseEntity.ok(repo.save(obj));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(@PathVariable Integer id, @RequestBody Cliente obj) {
        return repo.findById(id).map(c -> {
            c.setNombre(obj.getNombre());
            c.setCedula(obj.getCedula());
            c.setTelefono(obj.getTelefono());
            c.setCorreo(obj.getCorreo());
            c.setDireccion(obj.getDireccion());
            return ResponseEntity.ok(repo.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Integer id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("mensaje", "Cliente eliminado"));
    }
}
