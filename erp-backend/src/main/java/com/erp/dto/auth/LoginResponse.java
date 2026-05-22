package com.erp.dto.auth;

/**
 * Respuesta del POST /auth/login
 * {
 *   "token":      "eyJhbGci...",
 *   "tipo":       "Bearer",
 *   "nombre":     "Juan Pérez",
 *   "email":      "juan@empresa.com",
 *   "rol":        "ADMIN",
 *   "empresaId":  "uuid-empresa",
 *   "empresa":    "Ferretería El Clavo"
 * }
 */
public record LoginResponse(
        String token,
        String tipo,
        String nombre,
        String email,
        String rol,
        String empresaId,
        String empresa
) {
    public LoginResponse(String token, String nombre, String email,
                         String rol, String empresaId, String empresa) {
        this(token, "Bearer", nombre, email, rol, empresaId, empresa);
    }
}
