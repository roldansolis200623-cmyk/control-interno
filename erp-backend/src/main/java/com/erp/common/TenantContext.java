package com.erp.common;

import java.util.UUID;

/**
 * TenantContext — el corazón del multi-tenancy.
 *
 * ¿Cómo funciona?
 * 1. El JwtFilter extrae el empresa_id del token JWT
 * 2. Lo guarda aquí con set()
 * 3. Cada Service llama a get() para filtrar sus queries
 * 4. Al terminar el request, clear() limpia el ThreadLocal
 *
 * ThreadLocal garantiza que cada request HTTP tenga
 * su propio empresa_id sin interferir con otros requests
 * que se procesan en paralelo.
 */
public class TenantContext {

    private static final ThreadLocal<UUID> CURRENT_TENANT = new ThreadLocal<>();

    private TenantContext() {}

    public static void set(UUID empresaId) {
        CURRENT_TENANT.set(empresaId);
    }

    public static UUID get() {
        UUID id = CURRENT_TENANT.get();
        if (id == null) {
            throw new IllegalStateException("No hay empresa_id en el contexto. ¿Falta el JWT?");
        }
        return id;
    }

    public static void clear() {
        CURRENT_TENANT.remove();
    }
}
