package com.erp.service;

import com.erp.dto.auth.LoginRequest;
import com.erp.dto.auth.LoginResponse;
import com.erp.exception.BusinessException;
import com.erp.model.Usuario;
import com.erp.repository.UsuarioRepository;
import com.erp.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder   passwordEncoder;
    private final JwtUtil           jwtUtil;

    public AuthService(UsuarioRepository usuarioRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder   = passwordEncoder;
        this.jwtUtil           = jwtUtil;
    }

    public LoginResponse login(LoginRequest request) {
        UUID empresaId = parseEmpresaId(request.empresaId());

        Usuario usuario = usuarioRepository
                .findByEmailAndEmpresaId(request.email(), empresaId)
                .orElseThrow(() -> new BusinessException("Email o contraseña incorrectos"));

        if (!usuario.getActivo()) {
            throw new BusinessException("Usuario inactivo. Contacte al administrador.");
        }

        if (!passwordEncoder.matches(request.password(), usuario.getPasswordHash())) {
            throw new BusinessException("Email o contraseña incorrectos");
        }

        String token = jwtUtil.generateToken(
                usuario.getEmail(),
                empresaId,
                usuario.getId(),
                usuario.getRol()
        );

        return new LoginResponse(
                token,
                usuario.getNombre(),
                usuario.getEmail(),
                usuario.getRol(),
                empresaId.toString(),
                usuario.getEmpresa().getNombre()
        );
    }

    private UUID parseEmpresaId(String empresaId) {
        try {
            return UUID.fromString(empresaId);
        } catch (IllegalArgumentException e) {
            throw new BusinessException("empresaId inválido");
        }
    }
}