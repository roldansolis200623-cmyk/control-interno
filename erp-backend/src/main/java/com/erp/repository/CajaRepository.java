package com.erp.repository;

import com.erp.model.Caja;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CajaRepository extends JpaRepository<Caja, UUID> {

    // ── Requerido por CajaService.cajaActual() y DashboardService ─────────
    Optional<Caja> findByEmpresaIdAndEstado(UUID empresaId, String estado);

    // ── Requerido por CajaService.historial() ─────────────────────────────
    Page<Caja> findByEmpresaIdOrderByFechaAperturaDesc(UUID empresaId, Pageable pageable);

    // ── Alias con @Query (compatible con DashboardService) ─────────────────
    @Query("SELECT c FROM Caja c WHERE c.empresa.id = :empresaId AND c.estado = 'ABIERTA'")
    Optional<Caja> findCajaAbierta(@Param("empresaId") UUID empresaId);
}