package com.erp.repository;

import com.erp.model.Venta;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface VentaRepository extends JpaRepository<Venta, UUID> {

    // ── VentaService.listar() ─────────────────────────────────────────────
    Page<Venta> findByEmpresaIdOrderByFechaVentaDesc(UUID empresaId, Pageable pageable);

    // ── VentaService.ventasHoy() ──────────────────────────────────────────
    @Query("SELECT v FROM Venta v WHERE v.empresa.id = :empresaId " +
           "AND v.fechaVenta BETWEEN :inicio AND :fin ORDER BY v.fechaVenta DESC")
    Page<Venta> findByFecha(@Param("empresaId") UUID empresaId,
                             @Param("inicio") LocalDateTime inicio,
                             @Param("fin") LocalDateTime fin,
                             Pageable pageable);

    // ── VentaService.totalHoy() + CajaService.cerrar() + DashboardService ─
    @Query("SELECT COALESCE(SUM(v.total), 0) FROM Venta v WHERE v.empresa.id = :empresaId " +
           "AND v.estado != 'ANULADO' AND v.fechaVenta BETWEEN :inicio AND :fin")
    BigDecimal totalVentasPorFecha(@Param("empresaId") UUID empresaId,
                                    @Param("inicio") LocalDateTime inicio,
                                    @Param("fin") LocalDateTime fin);

    // ── VentaService.registrar() — genera número V-000001 ─────────────────
    Long countByEmpresaId(UUID empresaId);

    // ── ReporteService.dashboard() — nombre SIN "Id" como lo llama el service
    @Query("SELECT COALESCE(SUM(v.total), 0) FROM Venta v WHERE v.empresa.id = :empresaId " +
           "AND v.estado != 'ANULADO' AND v.fechaVenta BETWEEN :inicio AND :fin")
    BigDecimal sumTotalByEmpresaAndFecha(@Param("empresaId") UUID empresaId,
                                          @Param("inicio") LocalDateTime inicio,
                                          @Param("fin") LocalDateTime fin);

    @Query("SELECT COUNT(v) FROM Venta v WHERE v.empresa.id = :empresaId " +
           "AND v.estado != 'ANULADO' AND v.fechaVenta BETWEEN :inicio AND :fin")
    Long countByEmpresaAndFecha(@Param("empresaId") UUID empresaId,
                                 @Param("inicio") LocalDateTime inicio,
                                 @Param("fin") LocalDateTime fin);

    // ── ReporteService.ventasPorDia() ─────────────────────────────────────
    @Query(value = "SELECT CAST(v.fecha_venta AS date) as fecha, COUNT(v.id), SUM(v.total) " +
                   "FROM ventas v WHERE v.empresa_id = :empresaId " +
                   "AND v.estado != 'ANULADO' AND v.fecha_venta BETWEEN :inicio AND :fin " +
                   "GROUP BY CAST(v.fecha_venta AS date) ORDER BY fecha DESC",
           nativeQuery = true)
    List<Object[]> ventasPorDia(@Param("empresaId") UUID empresaId,
                                 @Param("inicio") LocalDateTime inicio,
                                 @Param("fin") LocalDateTime fin);

    // ── ReporteService.topProductos() ─────────────────────────────────────
    @Query(value = "SELECT p.id, p.nombre, SUM(dv.cantidad) as cantidad, SUM(dv.subtotal) as total " +
                   "FROM detalle_ventas dv " +
                   "JOIN productos p ON p.id = dv.producto_id " +
                   "JOIN ventas v ON v.id = dv.venta_id " +
                   "WHERE v.empresa_id = :empresaId AND v.estado != 'ANULADO' " +
                   "GROUP BY p.id, p.nombre ORDER BY cantidad DESC LIMIT :top",
           nativeQuery = true)
    List<Object[]> topProductosMasVendidos(@Param("empresaId") UUID empresaId,
                                            @Param("top") int top);

    // ── Extras ────────────────────────────────────────────────────────────
    Page<Venta> findByEmpresaId(UUID empresaId, Pageable pageable);
    Page<Venta> findByEmpresaIdAndEstado(UUID empresaId, String estado, Pageable pageable);
    List<Venta> findByClienteIdAndEmpresaId(UUID clienteId, UUID empresaId);

    @Query("SELECT v FROM Venta v WHERE v.empresa.id = :empresaId " +
           "AND LOWER(v.numeroVenta) LIKE LOWER(CONCAT('%', :numero, '%'))")
    Page<Venta> buscarPorNumero(@Param("empresaId") UUID empresaId,
                                @Param("numero") String numero,
                                Pageable pageable);
}