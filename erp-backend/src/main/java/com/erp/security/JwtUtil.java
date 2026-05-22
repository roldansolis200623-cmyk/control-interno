package com.erp.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

/**
 * JwtUtil — genera y valida tokens JWT.
 *
 * El token contiene:
 *   sub        → email del usuario
 *   empresaId  → UUID de la empresa (para el multi-tenant)
 *   usuarioId  → UUID del usuario
 *   rol        → rol del usuario (ADMIN, CAJERO, etc.)
 */
@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration-ms}")
    private long expirationMs;

    // ── Genera la clave secreta a partir del string de config ─────────────
    private SecretKey getKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    // ── Genera un token JWT ───────────────────────────────────────────────
    public String generateToken(String email, UUID empresaId, UUID usuarioId, String rol) {
        return Jwts.builder()
                .subject(email)
                .claim("empresaId",  empresaId.toString())
                .claim("usuarioId",  usuarioId.toString())
                .claim("rol",        rol)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationMs))
                .signWith(getKey())
                .compact();
    }

    // ── Extrae todos los claims del token ─────────────────────────────────
    private Claims extractClaims(String token) {
        return Jwts.parser()
                .verifyWith(getKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // ── Métodos de extracción individuales ────────────────────────────────
    public String extractEmail(String token) {
        return extractClaims(token).getSubject();
    }

    public UUID extractEmpresaId(String token) {
        return UUID.fromString(extractClaims(token).get("empresaId", String.class));
    }

    public UUID extractUsuarioId(String token) {
        return UUID.fromString(extractClaims(token).get("usuarioId", String.class));
    }

    public String extractRol(String token) {
        return extractClaims(token).get("rol", String.class);
    }

    // ── Valida que el token no haya expirado ──────────────────────────────
    public boolean isTokenValid(String token) {
        try {
            return !extractClaims(token).getExpiration().before(new Date());
        } catch (Exception e) {
            return false;
        }
    }
}
