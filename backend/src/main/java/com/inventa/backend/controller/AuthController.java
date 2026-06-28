package com.inventa.backend.controller;

import com.inventa.backend.model.Usuario;
import com.inventa.backend.repository.UsuarioRepository;
import com.inventa.backend.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000","http://localhost:5173","http://127.0.0.1:5500"})
public class AuthController {

    @Autowired private UsuarioRepository usuarioRepo;
    @Autowired private JwtUtil           jwtUtil;
    @Autowired private PasswordEncoder   passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");

        if (username == null || username.isBlank())
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error","El campo 'username' es obligatorio"));
        if (password == null || password.isBlank())
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error","El campo 'password' es obligatorio"));

        Optional<Usuario> opcional = usuarioRepo.findByUsername(username.trim());

        if (opcional.isEmpty())
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error","Usuario no encontrado"));

        Usuario usuario = opcional.get();

        if (!passwordEncoder.matches(password, usuario.getPassword()))
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error","Contraseña incorrecta"));

        // Incluir idUsuario en el token para que el frontend pueda usarlo
        String token = jwtUtil.generarToken(usuario.getUsername(), Map.of(
                "idUsuario", usuario.getIdUsuario(),
                "rol",       usuario.getRol().name()
        ));

        return ResponseEntity.ok(Map.of(
                "token",      token,
                "idUsuario",  usuario.getIdUsuario(),
                "nombre",     usuario.getNombre(),
                "username",   usuario.getUsername(),
                "rol",        usuario.getRol().name()
        ));
    }

    @PostMapping("/registro")
    public ResponseEntity<?> registro(@RequestBody Usuario nuevo) {
        if (nuevo.getUsername() == null || nuevo.getUsername().isBlank())
            return ResponseEntity.badRequest().body(Map.of("error","El username es obligatorio"));

        if (usuarioRepo.findByUsername(nuevo.getUsername()).isPresent())
            return ResponseEntity.badRequest().body(Map.of("error","El usuario ya existe"));

        nuevo.setPassword(passwordEncoder.encode(nuevo.getPassword()));
        if (nuevo.getRol() == null) nuevo.setRol(Usuario.Rol.vendedor);
        usuarioRepo.save(nuevo);
        return ResponseEntity.ok(Map.of("mensaje","Usuario creado exitosamente"));
    }
}
