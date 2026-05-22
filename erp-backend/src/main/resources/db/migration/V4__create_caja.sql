-- ============================================================
-- V4__create_caja.sql
-- Tablas de caja y movimientos
-- ============================================================

CREATE TABLE IF NOT EXISTS cajas (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id        UUID NOT NULL REFERENCES empresas(id),
    usuario_id        UUID NOT NULL REFERENCES usuarios(id),
    estado            VARCHAR(20) NOT NULL DEFAULT 'ABIERTA',
    monto_apertura    NUMERIC(12,2) NOT NULL DEFAULT 0,
    monto_cierre      NUMERIC(12,2),
    total_ventas      NUMERIC(12,2) DEFAULT 0,
    diferencia_cierre NUMERIC(12,2),
    descripcion       VARCHAR(255),
    fecha_apertura    TIMESTAMP NOT NULL DEFAULT NOW(),
    fecha_cierre      TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cajas_empresa ON cajas(empresa_id);
CREATE INDEX IF NOT EXISTS idx_cajas_estado  ON cajas(empresa_id, estado);

CREATE TABLE IF NOT EXISTS caja_movimientos (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    caja_id           UUID NOT NULL REFERENCES cajas(id) ON DELETE CASCADE,
    tipo              VARCHAR(20) NOT NULL,
    monto             NUMERIC(12,2) NOT NULL,
    concepto          VARCHAR(255),
    fecha_movimiento  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_caja_mov_caja ON caja_movimientos(caja_id);
