package com.erp.service;

import com.erp.common.TenantContext;
import com.erp.exception.BusinessException;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.Empresa;
import com.erp.model.Usuario;
import com.erp.repository.EmpresaRepository;
import com.erp.repository.UsuarioRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class UsuarioService {

    private final UsuarioRepository  usuarioRepository;
    private final EmpresaRepository  empresaRepository;
    private final PasswordEncoder    passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository,
                          EmpresaRepository empresaRepository,
                          PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.empresaRepository = empresaRepository;
        this.passwordEncoder   = passwordEncoder;
    }

    public Page<Usuario> listar(Pageable pageable) {
        UUID empresaId = TenantContext.get();
        return usuarioRepository.findByEmpresaId(empresaId, pageable);
    }

    public Usuario buscarPorId(UUID id) {
        UUID empresaId = TenantContext.get();
        Usuario u = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", id));
        if (!u.getEmpresa().getId().equals(empresaId)) {
            throw new ResourceNotFoundException("Usuario", id);
        }
        return u;
    }

    @Transactional
    public Usuario crear(Usuario usuario, String password) {
        UUID empresaId = TenantContext.get();

        if (usuarioRepository.existsByEmailAndEmpresaId(usuario.getEmail(), empresaId)) {
            throw new BusinessException("Ya existe un usuario con ese email en esta empresa");
        }

        Empresa empresa = empresaRepository.findById(empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa", empresaId));

        usuario.setEmpresa(empresa);
        usuario.setPasswordHash(passwordEncoder.encode(password));
        return usuarioRepository.save(usuario);
    }

    @Transactional
    public Usuario actualizar(UUID id, Usuario datos) {
        Usuario usuario = buscarPorId(id);
        usuario.setNombre(datos.getNombre());
        usuario.setRol(datos.getRol());
        usuario.setActivo(datos.getActivo());
        return usuarioRepository.save(usuario);
    }

    @Transactional
    public void cambiarPassword(UUID id, String nuevaPassword) {
        Usuario usuario = buscarPorId(id);
        usuario.setPasswordHash(passwordEncoder.encode(nuevaPassword));
        usuarioRepository.save(usuario);
    }
}