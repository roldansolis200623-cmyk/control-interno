package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.model.Cliente;
import com.erp.service.ClienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/clientes")
@Tag(name = "Clientes", description = "Gestión de clientes")
@SecurityRequirement(name = "bearerAuth")
public class ClienteController {

    private final ClienteService clienteService;

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    @GetMapping
    @Operation(summary = "Listar clientes con paginación y búsqueda opcional")
    public ResponseEntity<ApiResponse<Page<Cliente>>> listar(
            @RequestParam(required = false) String busqueda,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {

        var pageable = PageRequest.of(page, size, Sort.by("nombre").ascending());
        return ResponseEntity.ok(ApiResponse.ok(clienteService.listar(busqueda, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener cliente por ID")
    public ResponseEntity<ApiResponse<Cliente>> obtener(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(clienteService.buscarPorId(id)));
    }

    @PostMapping
    @Operation(summary = "Crear nuevo cliente")
    public ResponseEntity<ApiResponse<Cliente>> crear(@RequestBody Cliente cliente) {
        Cliente nuevo = clienteService.crear(cliente);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Cliente creado correctamente", nuevo));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar cliente")
    public ResponseEntity<ApiResponse<Cliente>> actualizar(@PathVariable UUID id,
                                                           @RequestBody Cliente cliente) {
        return ResponseEntity.ok(
                ApiResponse.ok("Cliente actualizado", clienteService.actualizar(id, cliente)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar cliente")
    public ResponseEntity<ApiResponse<Void>> eliminar(@PathVariable UUID id) {
        clienteService.eliminar(id);
        return ResponseEntity.ok(ApiResponse.ok("Cliente eliminado", null));
    }
}
