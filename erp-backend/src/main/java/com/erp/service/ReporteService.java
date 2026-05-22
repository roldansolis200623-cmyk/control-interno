package com.erp.service;

import com.erp.common.TenantContext;
import com.erp.dto.reporte.*;
import com.erp.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ReporteService {

    private final VentaRepository    ventaRepository;
    private final ProductoRepository productoRepository;
    private final ClienteRepository  clienteRepository;
    private final CajaRepository     cajaRepository;

    public ReporteService(VentaRepository ventaRepository,
                          ProductoRepository productoRepository,
                          ClienteRepository clienteRepository,
                          CajaRepository cajaRepository) {
        this.ventaRepository    = ventaRepository;
        this.productoRepository = productoRepository;
        this.clienteRepository  = clienteRepository;
        this.cajaRepository     = cajaRepository;
    }

    // ── Dashboard principal ───────────────────────────────────────────────
    public DashboardDTO dashboard() {
        UUID empresaId = TenantContext.get();
        DashboardDTO dto = new DashboardDTO();

        // Clientes y productos
        dto.setTotalClientes(clienteRepository.countByEmpresaId(empresaId));
        dto.setTotalProductos(productoRepository.countByEmpresaId(empresaId));
        dto.setProductosStockBajo(productoRepository.countStockBajo(empresaId));

        // Ventas de hoy
        LocalDateTime inicioDia = LocalDate.now().atStartOfDay();
        LocalDateTime finDia    = inicioDia.plusDays(1);
        dto.setVentasHoy(ventaRepository.sumTotalByEmpresaAndFecha(empresaId, inicioDia, finDia));
        dto.setCantVentasHoy(ventaRepository.countByEmpresaAndFecha(empresaId, inicioDia, finDia));

        // Ventas del mes
        LocalDateTime inicioMes = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        dto.setVentasMes(ventaRepository.sumTotalByEmpresaAndFecha(empresaId, inicioMes, finDia));
        dto.setCantVentasMes(ventaRepository.countByEmpresaAndFecha(empresaId, inicioMes, finDia));

        // Caja abierta actual
        cajaRepository.findCajaAbierta(empresaId)
                .ifPresent(c -> dto.setCajaActual(c.getMontoApertura()));

        return dto;
    }

    // ── Ventas por día (últimos N días) ───────────────────────────────────
    public List<VentasPorDiaDTO> ventasPorDia(int dias) {
        UUID empresaId = TenantContext.get();
        LocalDateTime desde = LocalDate.now().minusDays(dias - 1).atStartOfDay();
        LocalDateTime hasta = LocalDateTime.now();

        return ventaRepository.ventasPorDia(empresaId, desde, hasta)
                .stream()
                .map(row -> new VentasPorDiaDTO(
                        ((java.sql.Date) row[0]).toLocalDate(),
                        (Long) row[1],
                        (BigDecimal) row[2]))
                .collect(Collectors.toList());
    }

    // ── Top productos más vendidos ────────────────────────────────────────
    public List<ProductoMasVendidoDTO> topProductos(int top) {
        UUID empresaId = TenantContext.get();
        return ventaRepository.topProductosMasVendidos(empresaId, top)
                .stream()
                .map(row -> new ProductoMasVendidoDTO(
                        (UUID)       row[0],
                        (String)     row[1],
                        (Long)       row[2],
                        (BigDecimal) row[3]))
                .collect(Collectors.toList());
    }

    // ── Productos con stock bajo ──────────────────────────────────────────
    public List<?> productosStockBajo() {
        UUID empresaId = TenantContext.get();
        return productoRepository.findStockBajo(empresaId);
    }
}
