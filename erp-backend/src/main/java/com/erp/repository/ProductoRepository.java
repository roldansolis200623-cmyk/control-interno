package com.erp.repository;

import com.erp.model.Producto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, UUID> {

    // ── Listar activos ─────────────────────────────────────────────────────
    Page<Producto> findByEmpresaIdAndActivo(UUID empresaId, boolean activo, Pageable pageable);

    // ── Búsqueda por nombre ────────────────────────────────────────────────
    @Query("SELECT p FROM Producto p WHERE p.empresa.id = :empresaId AND p.activo = true " +
           "AND LOWER(p.nombre) LIKE LOWER(CONCAT('%', :nombre, '%'))")
    Page<Producto> buscarPorNombre(@Param("empresaId") UUID empresaId,
                                   @Param("nombre") String nombre,
                                   Pageable pageable);

    // ── Filtrar por categoría ──────────────────────────────────────────────
    Page<Producto> findByEmpresaIdAndCategoriaIdAndActivo(UUID empresaId, UUID categoriaId,
                                                          boolean activo, Pageable pageable);

    // ── Código de barras ───────────────────────────────────────────────────
    Optional<Producto> findByCodigoBarrasAndEmpresaId(String codigoBarras, UUID empresaId);
    boolean existsByCodigoBarrasAndEmpresaId(String codigoBarras, UUID empresaId);

    // ── Stock bajo — requerido por ProductoService, DashboardService y ReporteService ──
    @Query("SELECT p FROM Producto p WHERE p.empresa.id = :empresaId AND p.activo = true " +
           "AND p.stock <= p.stockMinimo")
    List<Producto> findStockBajo(@Param("empresaId") UUID empresaId);

    // Alias para compatibilidad con código que llame findProductosStockBajo
    @Query("SELECT p FROM Producto p WHERE p.empresa.id = :empresaId AND p.activo = true " +
           "AND p.stock <= p.stockMinimo")
    List<Producto> findProductosStockBajo(@Param("empresaId") UUID empresaId);

    // ── Conteos requeridos por ReporteService ──────────────────────────────
    Long countByEmpresaId(UUID empresaId);

    @Query("SELECT COUNT(p) FROM Producto p WHERE p.empresa.id = :empresaId AND p.activo = true " +
           "AND p.stock <= p.stockMinimo")
    Long countStockBajo(@Param("empresaId") UUID empresaId);
}