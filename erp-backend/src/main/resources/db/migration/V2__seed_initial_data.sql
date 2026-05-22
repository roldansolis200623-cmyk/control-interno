-- ============================================================
-- V2__seed_initial_data.sql
-- Datos iniciales para pruebas del Sprint 1
-- ============================================================

-- Empresa de prueba
INSERT INTO empresas (id, nombre, ruc, telefono, plan, activo, timezone)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'Ferretería El Tornillo SAC',
    '20123456789',
    '999888777',
    'BASICO',
    true,
    'America/Lima'
);

-- Usuario admin de prueba
-- password: Admin123! (hasheado con BCrypt factor 12)
INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, rol, activo)
VALUES (
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Administrador',
    'admin@ferreteria.com',
    '$2a$12$LKCzMWxNASREdSgNMNUAeOsZi4XRLGWdX2EJMFKQxCivIfqkRb1We',
    'ADMIN',
    true
);

-- Usuario cajero de prueba
-- password: Cajero123!
INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, rol, activo)
VALUES (
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'Juan Cajero',
    'cajero@ferreteria.com',
    '$2a$12$LKCzMWxNASREdSgNMNUAeOsZi4XRLGWdX2EJMFKQxCivIfqkRb1We',
    'CAJERO',
    true
);
