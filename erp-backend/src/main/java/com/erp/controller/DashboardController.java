package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.dto.dashboard.DashboardDTO;
import com.erp.dto.dashboard.VentaResumenDTO;
import com.erp.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dashboard")
@Tag(name = "Dashboard", description = "Reportes y métricas del negocio")
@SecurityRequirement(name = "bearerAuth")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    @Operation(summary = "Resumen general del negocio (ventas hoy, mes, stock, caja)")
    public ResponseEntity<ApiResponse<DashboardDTO>> dashboard() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.dashboard()));
    }

    @GetMapping("/ventas-30-dias")
    @Operation(summary = "Ventas agrupadas por día — últimos 30 días")
    public ResponseEntity<ApiResponse<List<VentaResumenDTO>>> ventas30Dias() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.ventasUltimos30Dias()));
    }

    @GetMapping("/top-productos")
    @Operation(summary = "Top 10 productos más vendidos")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> topProductos(
            @RequestParam(defaultValue = "30") int dias) {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.topProductos(dias)));
    }
}
