package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.dto.venta.VentaRequest;
import com.erp.model.Venta;
import com.erp.service.VentaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.UUID;

@RestController
@RequestMapping("/ventas")
@Tag(name = "Ventas", description = "Registro y consulta de ventas")
@SecurityRequirement(name = "bearerAuth")
public class VentaController {

    private final VentaService ventaService;

    public VentaController(VentaService ventaService) {
        this.ventaService = ventaService;
    }

    @GetMapping
    @Operation(summary = "Historial de ventas paginado")
    public ResponseEntity<ApiResponse<Page<Venta>>> listar(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {

        var pageable = PageRequest.of(page, size, Sort.by("fechaVenta").descending());
        return ResponseEntity.ok(ApiResponse.ok(ventaService.listar(pageable)));
    }

    @GetMapping("/hoy")
    @Operation(summary = "Ventas del día de hoy")
    public ResponseEntity<ApiResponse<Page<Venta>>> hoy(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {

        var pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.ok(ventaService.ventasHoy(pageable)));
    }

    @GetMapping("/total-hoy")
    @Operation(summary = "Total en soles vendido hoy")
    public ResponseEntity<ApiResponse<BigDecimal>> totalHoy() {
        return ResponseEntity.ok(ApiResponse.ok(ventaService.totalHoy()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener venta con su detalle")
    public ResponseEntity<ApiResponse<Venta>> obtener(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(ventaService.buscarPorId(id)));
    }

    @PostMapping
    @Operation(summary = "Registrar nueva venta — descuenta stock automáticamente")
    public ResponseEntity<ApiResponse<Venta>> registrar(@RequestBody VentaRequest request) {
        Venta venta = ventaService.registrar(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Venta registrada correctamente", venta));
    }

    @PatchMapping("/{id}/anular")
    @Operation(summary = "Anular venta — devuelve el stock")
    public ResponseEntity<ApiResponse<Venta>> anular(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok("Venta anulada", ventaService.anular(id)));
    }
}
