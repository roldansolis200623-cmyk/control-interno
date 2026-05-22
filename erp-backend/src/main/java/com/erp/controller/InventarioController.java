package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.model.InventarioMovimiento;
import com.erp.service.InventarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/inventario")
@Tag(name = "Inventario", description = "Kardex y movimientos de stock")
@SecurityRequirement(name = "bearerAuth")
public class InventarioController {

    private final InventarioService inventarioService;

    public InventarioController(InventarioService inventarioService) {
        this.inventarioService = inventarioService;
    }

    @GetMapping
    @Operation(summary = "Todos los movimientos de inventario de la empresa")
    public ResponseEntity<ApiResponse<Page<InventarioMovimiento>>> listar(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                ApiResponse.ok(inventarioService.listar(PageRequest.of(page, size))));
    }

    @GetMapping("/kardex/{productoId}")
    @Operation(summary = "Kardex completo de un producto")
    public ResponseEntity<ApiResponse<Page<InventarioMovimiento>>> kardex(
            @PathVariable UUID productoId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                ApiResponse.ok(inventarioService.kardex(productoId, PageRequest.of(page, size))));
    }

    @GetMapping("/por-tipo/{tipo}")
    @Operation(summary = "Movimientos por tipo: ENTRADA, SALIDA o AJUSTE")
    public ResponseEntity<ApiResponse<List<InventarioMovimiento>>> porTipo(
            @PathVariable String tipo) {
        return ResponseEntity.ok(ApiResponse.ok(inventarioService.porTipo(tipo)));
    }

    @PostMapping("/entrada")
    @Operation(summary = "Registrar entrada de stock (compra, devolución)")
    public ResponseEntity<ApiResponse<InventarioMovimiento>> entrada(
            @RequestBody Map<String, Object> body) {
        UUID productoId = UUID.fromString(body.get("productoId").toString());
        Integer cantidad = Integer.parseInt(body.get("cantidad").toString());
        BigDecimal costo = body.containsKey("costo")
                ? new BigDecimal(body.get("costo").toString()) : null;
        String motivo = body.getOrDefault("motivo", "Entrada de stock").toString();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Entrada registrada",
                        inventarioService.entrada(productoId, cantidad, costo, motivo)));
    }

    @PostMapping("/ajuste")
    @Operation(summary = "Ajustar stock por inventario físico")
    public ResponseEntity<ApiResponse<InventarioMovimiento>> ajuste(
            @RequestBody Map<String, Object> body) {
        UUID productoId  = UUID.fromString(body.get("productoId").toString());
        Integer nuevoStock = Integer.parseInt(body.get("nuevoStock").toString());
        String motivo    = body.getOrDefault("motivo", "Ajuste de inventario").toString();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Ajuste registrado",
                        inventarioService.ajuste(productoId, nuevoStock, motivo)));
    }
}
