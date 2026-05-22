package com.erp.controller;

import com.erp.common.ApiResponse;
import com.erp.model.Caja;
import com.erp.model.CajaMovimiento;
import com.erp.service.CajaService;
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
@RequestMapping("/caja")
@Tag(name = "Caja", description = "Apertura, cierre y movimientos de caja")
@SecurityRequirement(name = "bearerAuth")
public class CajaController {

    private final CajaService cajaService;

    public CajaController(CajaService cajaService) {
        this.cajaService = cajaService;
    }

    @GetMapping("/actual")
    @Operation(summary = "Ver caja actualmente abierta")
    public ResponseEntity<ApiResponse<Caja>> actual() {
        return ResponseEntity.ok(ApiResponse.ok(cajaService.cajaActual()));
    }

    @GetMapping("/historial")
    @Operation(summary = "Historial de cajas")
    public ResponseEntity<ApiResponse<Page<Caja>>> historial(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                ApiResponse.ok(cajaService.historial(PageRequest.of(page, size))));
    }

    @GetMapping("/{cajaId}/movimientos")
    @Operation(summary = "Movimientos de una caja")
    public ResponseEntity<ApiResponse<List<CajaMovimiento>>> movimientos(
            @PathVariable UUID cajaId) {
        return ResponseEntity.ok(ApiResponse.ok(cajaService.movimientos(cajaId)));
    }

    @PostMapping("/abrir")
    @Operation(summary = "Abrir caja con monto inicial")
    public ResponseEntity<ApiResponse<Caja>> abrir(@RequestBody Map<String, Object> body) {
        BigDecimal monto = new BigDecimal(body.getOrDefault("montoApertura", "0").toString());
        String descripcion = body.getOrDefault("descripcion", "").toString();
        Caja caja = cajaService.abrir(monto, descripcion);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Caja abierta correctamente", caja));
    }

    @PostMapping("/cerrar")
    @Operation(summary = "Cerrar caja con monto final contado")
    public ResponseEntity<ApiResponse<Caja>> cerrar(@RequestBody Map<String, Object> body) {
        BigDecimal monto = new BigDecimal(body.getOrDefault("montoCierre", "0").toString());
        return ResponseEntity.ok(ApiResponse.ok("Caja cerrada", cajaService.cerrar(monto)));
    }

    @PostMapping("/movimiento")
    @Operation(summary = "Registrar ingreso o egreso manual de caja")
    public ResponseEntity<ApiResponse<CajaMovimiento>> movimiento(
            @RequestBody Map<String, Object> body) {
        String tipo     = body.getOrDefault("tipo", "INGRESO").toString();
        BigDecimal monto = new BigDecimal(body.get("monto").toString());
        String concepto = body.getOrDefault("concepto", "").toString();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Movimiento registrado",
                        cajaService.registrarMovimiento(tipo, monto, concepto)));
    }
}
