package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.dto.reporte.*;
import com.erp.service.ReporteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reportes")
@Tag(name = "Reportes", description = "Dashboard y reportes del negocio")
@SecurityRequirement(name = "bearerAuth")
public class ReporteController {

    private final ReporteService reporteService;

    public ReporteController(ReporteService reporteService) {
        this.reporteService = reporteService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Resumen general del negocio (KPIs principales)")
    public ResponseEntity<ApiResponse<DashboardDTO>> dashboard() {
        return ResponseEntity.ok(ApiResponse.ok(reporteService.dashboard()));
    }

    @GetMapping("/ventas-por-dia")
    @Operation(summary = "Ventas agrupadas por día (últimos N días)")
    public ResponseEntity<ApiResponse<List<VentasPorDiaDTO>>> ventasPorDia(
            @RequestParam(defaultValue = "30") int dias) {
        return ResponseEntity.ok(ApiResponse.ok(reporteService.ventasPorDia(dias)));
    }

    @GetMapping("/top-productos")
    @Operation(summary = "Top N productos más vendidos")
    public ResponseEntity<ApiResponse<List<ProductoMasVendidoDTO>>> topProductos(
            @RequestParam(defaultValue = "10") int top) {
        return ResponseEntity.ok(ApiResponse.ok(reporteService.topProductos(top)));
    }

    @GetMapping("/stock-bajo")
    @Operation(summary = "Productos con stock por debajo del mínimo")
    public ResponseEntity<ApiResponse<?>> stockBajo() {
        return ResponseEntity.ok(ApiResponse.ok(reporteService.productosStockBajo()));
    }
}
