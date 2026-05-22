package com.erp.service;

import com.erp.common.TenantContext;
import com.erp.dto.dashboard.DashboardDTO;
import com.erp.dto.dashboard.VentaResumenDTO;
import com.erp.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class DashboardService {

    private final ReporteRepository   reporteRepository;
    private final ClienteRepository   clienteRepository;
    private final ProductoRepository  productoRepository;
    private final CajaRepository      cajaRepository;
    private final VentaRepository     ventaRepository;

    public DashboardService(ReporteRepository reporteRepository,
                            ClienteRepository clienteRepository,
                            ProductoRepository productoRepository,
                            CajaRepository cajaRepository,
                            VentaRepository ventaRepository) {
        this.reporteRepository  = reporteRepository;
        this.clienteRepository  = clienteRepository;
        this.productoRepository = productoRepository;
        this.cajaRepository     = cajaRepository;
        this.ventaRepository    = ventaRepository;
    }

    // ── Dashboard principal ───────────────────────────────────────────────
    public DashboardDTO dashboard() {
        UUID empresaId = TenantContext.get();

        LocalDateTime inicioHoy = LocalDate.now().atStartOfDay();
        LocalDateTime finHoy    = inicioHoy.plusDays(1).minusSeconds(1);
        LocalDateTime inicioMes = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime finMes    = inicioHoy.plusDays(1).minusSeconds(1);

        DashboardDTO dto = new DashboardDTO();

        // Ventas hoy
        dto.setTotalVentasHoy(
                reporteRepository.totalVentasPorFecha(empresaId, inicioHoy, finHoy));
        dto.setCantidadVentasHoy(
                reporteRepository.countVentasPorFecha(empresaId, inicioHoy, finHoy));

        // Ventas del mes
        dto.setTotalVentasMes(
                reporteRepository.totalVentasPorFecha(empresaId, inicioMes, finMes));
        dto.setCantidadVentasMes(
                reporteRepository.countVentasPorFecha(empresaId, inicioMes, finMes));

        // Clientes y productos
        dto.setTotalClientes(clienteRepository.findByEmpresaId(empresaId,
                org.springframework.data.domain.PageRequest.of(0, 1)).getTotalElements());
        dto.setTotalProductos(productoRepository.findByEmpresaIdAndActivo(empresaId, true,
                org.springframework.data.domain.PageRequest.of(0, 1)).getTotalElements());
        dto.setProductosStockBajo((long) productoRepository.findStockBajo(empresaId).size());

        // Estado de caja
        var cajaOpt = cajaRepository.findByEmpresaIdAndEstado(empresaId, "ABIERTA");
        dto.setCajaAbierta(cajaOpt.isPresent());
        if (cajaOpt.isPresent()) {
            var caja = cajaOpt.get();
            BigDecimal totalVentasCaja = ventaRepository.totalVentasPorFecha(
                    empresaId, caja.getFechaApertura(), LocalDateTime.now());
            dto.setSaldoCaja(caja.getMontoApertura()
                    .add(totalVentasCaja != null ? totalVentasCaja : BigDecimal.ZERO));
        }

        return dto;
    }

    // ── Ventas por día — últimos 30 días ──────────────────────────────────
    public List<VentaResumenDTO> ventasUltimos30Dias() {
        UUID empresaId = TenantContext.get();
        LocalDateTime desde = LocalDate.now().minusDays(30).atStartOfDay();
        return reporteRepository.ventasPorDia(empresaId, desde);
    }

    // ── Top 10 productos más vendidos ─────────────────────────────────────
    public List<Map<String, Object>> topProductos(int dias) {
        UUID empresaId = TenantContext.get();
        LocalDateTime desde = LocalDate.now().minusDays(dias).atStartOfDay();
        List<Object[]> rows = reporteRepository.topProductos(empresaId, desde);

        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : rows) {
            result.add(Map.of(
                    "producto",   row[0],
                    "cantidad",   row[1],
                    "total",      row[2]
            ));
        }
        return result;
    }
}
