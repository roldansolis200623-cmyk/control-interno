package com.erp.repository;

import com.erp.model.Cliente;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, UUID> {

    Page<Cliente> findByEmpresaId(UUID empresaId, Pageable pageable);

    @Query("SELECT c FROM Cliente c WHERE c.empresa.id = :empresaId " +
           "AND LOWER(c.nombre) LIKE LOWER(CONCAT('%', :nombre, '%'))")
    Page<Cliente> buscarPorNombre(@Param("empresaId") UUID empresaId,
                                  @Param("nombre") String nombre,
                                  Pageable pageable);

    Optional<Cliente> findByDniAndEmpresaId(String dni, UUID empresaId);
    Optional<Cliente> findByRucAndEmpresaId(String ruc, UUID empresaId);

    boolean existsByDniAndEmpresaId(String dni, UUID empresaId);
    boolean existsByRucAndEmpresaId(String ruc, UUID empresaId);
    boolean existsByEmailAndEmpresaId(String email, UUID empresaId);

    // ── Requerido por ReporteService.dashboard() ──────────────────────────
    Long countByEmpresaId(UUID empresaId);
}