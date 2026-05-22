package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.model.Empresa;
import com.erp.service.EmpresaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/empresas")
@Tag(name = "Empresas", description = "Gestión de empresas (tenants)")
@SecurityRequirement(name = "bearerAuth")
public class EmpresaController {

    private final EmpresaService empresaService;

    public EmpresaController(EmpresaService empresaService) {
        this.empresaService = empresaService;
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener empresa por ID")
    public ResponseEntity<ApiResponse<Empresa>> obtener(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(empresaService.buscarPorId(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Crear nueva empresa")
    public ResponseEntity<ApiResponse<Empresa>> crear(@RequestBody Empresa empresa) {
        Empresa nueva = empresaService.crear(empresa);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Empresa creada correctamente", nueva));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Actualizar empresa")
    public ResponseEntity<ApiResponse<Empresa>> actualizar(@PathVariable UUID id,
                                                           @RequestBody Empresa empresa) {
        return ResponseEntity.ok(ApiResponse.ok("Empresa actualizada", empresaService.actualizar(id, empresa)));
    }
}
