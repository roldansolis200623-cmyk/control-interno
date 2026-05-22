-- ============================================================
-- V5__create_inventario_movimientos.sql
-- Tabla para el Kardex de inventario
-- ============================================================

CREATE TABLE IF NOT EXISTS inventario_movimientos (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id       UUID NOT NULL REFERENCES empresas(id),
    producto_id      UUID NOT NULL REFERENCES productos(id),
    tipo             VARCHAR(20) NOT NULL,  -- ENTRADA | SALIDA | AJUSTE
    cantidad         INTEGER NOT NULL,
    stock_antes      INTEGER NOT NULL,
    stock_despues    INTEGER NOT NULL,
    costo            NUMERIC(12,2),
    motivo           VARCHAR(255),
    referencia_id    UUID,
    fecha_movimiento TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inv_mov_empresa  ON inventario_movimientos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_inv_mov_producto ON inventario_movimientos(producto_id);
CREATE INDEX IF NOT EXISTS idx_inv_mov_fecha    ON inventario_movimientos(fecha_movimiento DESC);
