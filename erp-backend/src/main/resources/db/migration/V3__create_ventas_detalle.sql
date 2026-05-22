-- ============================================================
-- V3__create_ventas_detalle.sql  (CORREGIDO)
-- Crea tabla ventas + detalle_ventas
-- ============================================================

-- Tabla ventas
CREATE TABLE IF NOT EXISTS ventas (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id      UUID NOT NULL REFERENCES empresas(id),
    cliente_id      UUID REFERENCES clientes(id),
    usuario_id      UUID NOT NULL REFERENCES usuarios(id),
    numero_venta    VARCHAR(20),
    tipo_pago       VARCHAR(20) NOT NULL DEFAULT 'CONTADO',
    estado          VARCHAR(20) NOT NULL DEFAULT 'PAGADO',
    subtotal        NUMERIC(12,2) NOT NULL DEFAULT 0,
    igv             NUMERIC(12,2) NOT NULL DEFAULT 0,
    descuento       NUMERIC(12,2) NOT NULL DEFAULT 0,
    total           NUMERIC(12,2) NOT NULL DEFAULT 0,
    observacion     TEXT,
    fecha_venta     TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ventas_empresa     ON ventas(empresa_id);
CREATE INDEX IF NOT EXISTS idx_ventas_fecha       ON ventas(empresa_id, fecha_venta DESC);
CREATE INDEX IF NOT EXISTS idx_ventas_cliente     ON ventas(cliente_id);

-- Tabla detalle_ventas
CREATE TABLE IF NOT EXISTS detalle_ventas (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    venta_id        UUID NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
    producto_id     UUID NOT NULL REFERENCES productos(id),
    cantidad        INTEGER NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(12,2) NOT NULL,
    descuento       NUMERIC(5,2) NOT NULL DEFAULT 0,
    subtotal        NUMERIC(12,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_detalle_ventas_venta    ON detalle_ventas(venta_id);
CREATE INDEX IF NOT EXISTS idx_detalle_ventas_producto ON detalle_ventas(producto_id);