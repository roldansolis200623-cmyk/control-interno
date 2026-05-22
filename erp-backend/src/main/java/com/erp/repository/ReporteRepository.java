package com.erp.repository;

import com.erp.dto.dashboard.VentaResumenDTO;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Queries específicas para reportes y dashboard.
 * Usa VentaRepository como base — extendida con interface separada.
 */
@Repository
public interface ReporteRepository extends org.springframework.data.jpa.repository.JpaRepository<com.erp.model.Venta, UUID> {

    // ── Ventas por día (últimos N días) ───────────────────────────────────
    @Query("SELECT new com.erp.dto.dashboard.VentaResumenDTO(" +
           "CAST(v.fechaVenta AS string), COUNT(v), SUM(v.subtotal), SUM(v.igv), SUM(v.total)) " +
           "FROM Venta v WHERE v.empresa.id = :empresaId " +
           "AND v.fechaVenta >= :desde AND v.estado != 'ANULADO' " +
           "GROUP BY CAST(v.fechaVenta AS string) ORDER BY CAST(v.fechaVenta AS string) DESC")
    List<VentaResumenDTO> ventasPorDia(@Param("empresaId") UUID empresaId,
                                       @Param("desde") LocalDateTime desde);

    // ── Cantidad de ventas hoy ────────────────────────────────────────────
    @Query("SELECT COUNT(v) FROM Venta v WHERE v.empresa.id = :empresaId " +
           "AND v.fechaVenta >= :inicio AND v.fechaVenta <= :fin AND v.estado != 'ANULADO'")
    Long countVentasPorFecha(@Param("empresaId") UUID empresaId,
                             @Param("inicio") LocalDateTime inicio,
                             @Param("fin") LocalDateTime fin);

    // ── Total ventas del mes ──────────────────────────────────────────────
    @Query("SELECT COALESCE(SUM(v.total), 0) FROM Venta v WHERE v.empresa.id = :empresaId " +
           "AND v.fechaVenta >= :inicio AND v.fechaVenta <= :fin AND v.estado != 'ANULADO'")
    BigDecimal totalVentasPorFecha(@Param("empresaId") UUID empresaId,
                                   @Param("inicio") LocalDateTime inicio,
                                   @Param("fin") LocalDateTime fin);

    // ── Top 10 productos más vendidos ─────────────────────────────────────
    @Query("SELECT d.producto.nombre, SUM(d.cantidad), SUM(d.subtotal) " +
           "FROM DetalleVenta d WHERE d.venta.empresa.id = :empresaId " +
           "AND d.venta.fechaVenta >= :desde AND d.venta.estado != 'ANULADO' " +
           "GROUP BY d.producto.nombre ORDER BY SUM(d.cantidad) DESC")
    List<Object[]> topProductos(@Param("empresaId") UUID empresaId,
                                @Param("desde") LocalDateTime desde);
}
