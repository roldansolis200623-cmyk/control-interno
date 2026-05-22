package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.model.Producto;
import com.erp.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/productos")
@Tag(name = "Productos", description = "Gestión de productos e inventario")
@SecurityRequirement(name = "bearerAuth")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    @GetMapping
    @Operation(summary = "Listar productos activos con búsqueda y filtro por categoría")
    public ResponseEntity<ApiResponse<Page<Producto>>> listar(
            @RequestParam(required = false) String busqueda,
            @RequestParam(required = false) UUID categoriaId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {

        var pageable = PageRequest.of(page, size, Sort.by("nombre").ascending());
        return ResponseEntity.ok(
                ApiResponse.ok(productoService.listar(busqueda, categoriaId, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener producto por ID")
    public ResponseEntity<ApiResponse<Producto>> obtener(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(productoService.buscarPorId(id)));
    }

    @GetMapping("/stock-bajo")
    @Operation(summary = "Productos con stock igual o menor al mínimo configurado")
    public ResponseEntity<ApiResponse<List<Producto>>> stockBajo() {
        return ResponseEntity.ok(ApiResponse.ok(productoService.stockBajo()));
    }

    @PostMapping
    @Operation(summary = "Crear nuevo producto")
    public ResponseEntity<ApiResponse<Producto>> crear(
            @RequestBody Producto producto,
            @RequestParam(required = false) UUID categoriaId) {

        Producto nuevo = productoService.crear(producto, categoriaId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Producto creado correctamente", nuevo));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar producto")
    public ResponseEntity<ApiResponse<Producto>> actualizar(
            @PathVariable UUID id,
            @RequestBody Producto producto,
            @RequestParam(required = false) UUID categoriaId) {

        return ResponseEntity.ok(ApiResponse.ok("Producto actualizado",
                productoService.actualizar(id, producto, categoriaId)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Desactivar producto (soft delete)")
    public ResponseEntity<ApiResponse<Void>> desactivar(@PathVariable UUID id) {
        productoService.desactivar(id);
        return ResponseEntity.ok(ApiResponse.ok("Producto desactivado", null));
    }
}
