package com.erp.repository;

import com.erp.model.Usuario;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, UUID> {

    // Busca usuario por email dentro de una empresa específica (login multi-tenant)
    Optional<Usuario> findByEmailAndEmpresaId(String email, UUID empresaId);

    // Para el UserDetailsService — busca por email en cualquier empresa
    Optional<Usuario> findByEmail(String email);

    // Lista todos los usuarios de una empresa con paginación
    Page<Usuario> findByEmpresaId(UUID empresaId, Pageable pageable);

    // Verifica si ya existe ese email en la empresa
    boolean existsByEmailAndEmpresaId(String email, UUID empresaId);
}
