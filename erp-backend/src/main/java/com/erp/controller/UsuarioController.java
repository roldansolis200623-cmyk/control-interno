package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.model.Usuario;
import com.erp.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/usuarios")
@Tag(name = "Usuarios", description = "Gestion de usuarios de la empresa")
@SecurityRequirement(name = "bearerAuth")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    @Operation(summary = "Listar usuarios de la empresa")
    public ResponseEntity<ApiResponse<Page<Usuario>>> listar(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                ApiResponse.ok(usuarioService.listar(PageRequest.of(page, size))));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener usuario por ID")
    public ResponseEntity<ApiResponse<Usuario>> obtener(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(usuarioService.buscarPorId(id)));
    }

    @PostMapping
    @Operation(summary = "Crear nuevo usuario")
    public ResponseEntity<ApiResponse<Usuario>> crear(@RequestBody Map<String, Object> body) {
        Usuario u = new Usuario();
        u.setNombre(body.getOrDefault("nombre", "").toString());
        u.setEmail(body.getOrDefault("email", "").toString());
        u.setRol(body.getOrDefault("rol", "CAJERO").toString());
        u.setActivo(true);
        String password = body.getOrDefault("password", "").toString();
        Usuario creado = usuarioService.crear(u, password);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Usuario creado correctamente", creado));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar nombre, rol y estado")
    public ResponseEntity<ApiResponse<Usuario>> actualizar(
            @PathVariable UUID id, @RequestBody Map<String, Object> body) {
        Usuario datos = new Usuario();
        datos.setNombre(body.getOrDefault("nombre", "").toString());
        datos.setRol(body.getOrDefault("rol", "CAJERO").toString());
        datos.setActivo(Boolean.parseBoolean(body.getOrDefault("activo", "true").toString()));
        return ResponseEntity.ok(
                ApiResponse.ok("Usuario actualizado", usuarioService.actualizar(id, datos)));
    }

    @PatchMapping("/{id}/password")
    @Operation(summary = "Cambiar contrasena del usuario")
    public ResponseEntity<ApiResponse<Void>> cambiarPassword(
            @PathVariable UUID id, @RequestBody Map<String, String> body) {
        String nueva = body.getOrDefault("password", "");
        if (nueva.length() < 6) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("La contrasena debe tener al menos 6 caracteres"));
        }
        usuarioService.cambiarPassword(id, nueva);
        return ResponseEntity.ok(ApiResponse.ok("Contrasena actualizada", null));
    }
}