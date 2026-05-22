package com.erp.repository;

import com.erp.model.InventarioMovimiento;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface InventarioMovimientoRepository extends JpaRepository<InventarioMovimiento, UUID> {

    // Kardex de un producto específico
    Page<InventarioMovimiento> findByProductoIdOrderByFechaMovimientoDesc(
            UUID productoId, Pageable pageable);

    // Todos los movimientos de la empresa
    Page<InventarioMovimiento> findByEmpresaIdOrderByFechaMovimientoDesc(
            UUID empresaId, Pageable pageable);

    // Movimientos por tipo (ENTRADA, SALIDA, AJUSTE)
    @Query("SELECT m FROM InventarioMovimiento m WHERE m.empresa.id = :empresaId " +
           "AND m.tipo = :tipo ORDER BY m.fechaMovimiento DESC")
    List<InventarioMovimiento> findByTipo(@Param("empresaId") UUID empresaId,
                                          @Param("tipo") String tipo);
}
