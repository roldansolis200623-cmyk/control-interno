package com.erp.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * Body del POST /auth/login
 * {
 *   "email":     "admin@ferreteria.com",
 *   "password":  "mi-contraseña",
 *   "empresaId": "uuid-de-la-empresa"
 * }
 */
public record LoginRequest(

        @NotBlank(message = "El email es obligatorio")
        @Email(message = "Email inválido")
        String email,

        @NotBlank(message = "La contraseña es obligatoria")
        String password,

        @NotBlank(message = "El empresaId es obligatorio")
        String empresaId
) {}
