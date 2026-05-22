package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.common.TenantContext;
import com.erp.model.Categoria;
import com.erp.model.Empresa;
import com.erp.repository.CategoriaRepository;
import com.erp.repository.EmpresaRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/categorias")
@Tag(name = "Categorías", description = "Categorías de productos")
@SecurityRequirement(name = "bearerAuth")
public class CategoriaController {

    private final CategoriaRepository categoriaRepository;
    private final EmpresaRepository   empresaRepository;

    public CategoriaController(CategoriaRepository categoriaRepository,
                                EmpresaRepository empresaRepository) {
        this.categoriaRepository = categoriaRepository;
        this.empresaRepository   = empresaRepository;
    }

    @GetMapping
    @Operation(summary = "Listar todas las categorías de la empresa")
    public ResponseEntity<ApiResponse<List<Categoria>>> listar() {
        UUID empresaId = TenantContext.get();
        return ResponseEntity.ok(
                ApiResponse.ok(categoriaRepository.findByEmpresaId(empresaId)));
    }

    @PostMapping
    @Operation(summary = "Crear nueva categoría")
    public ResponseEntity<ApiResponse<Categoria>> crear(@RequestBody Categoria categoria) {
        UUID empresaId = TenantContext.get();
        Empresa empresa = empresaRepository.findById(empresaId)
                .orElseThrow();
        categoria.setEmpresa(empresa);
        Categoria nueva = categoriaRepository.save(categoria);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Categoría creada", nueva));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar categoría")
    public ResponseEntity<ApiResponse<Void>> eliminar(@PathVariable UUID id) {
        categoriaRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Categoría eliminada", null));
    }
}
