-- ============================================================
-- V1__create_tables.sql
-- Migración inicial — ERP SaaS Multi-Tenant
-- Flyway ejecuta este script automáticamente al iniciar la app
-- ============================================================

-- Extensión para UUID nativos en PostgreSQL
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- TABLA: empresas  (raíz del multi-tenant)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE empresas (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre          VARCHAR(150)  NOT NULL,
    ruc             VARCHAR(20)   UNIQUE,
    telefono        VARCHAR(20),
    direccion       VARCHAR(255),
    plan            VARCHAR(50)   NOT NULL DEFAULT 'BASICO',
    activo          BOOLEAN       NOT NULL DEFAULT TRUE,   -- ✅ campo añadido
    timezone        VARCHAR(50)   NOT NULL DEFAULT 'America/Lima',  -- ✅ añadido
    fecha_creacion  TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: usuarios
-- ─────────────────────────────────────────────────────────────
CREATE TABLE usuarios (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID          NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nombre          VARCHAR(100)  NOT NULL,
    email           VARCHAR(150)  NOT NULL,
    password_hash   TEXT          NOT NULL,
    rol             VARCHAR(30)   NOT NULL DEFAULT 'CAJERO',  -- ADMIN|GERENTE|CAJERO|SUPERVISOR
    activo          BOOLEAN       NOT NULL DEFAULT TRUE,
    fecha_creacion  TIMESTAMP     NOT NULL DEFAULT NOW(),

    -- Un email es único dentro de cada empresa
    CONSTRAINT uq_usuario_email_empresa UNIQUE (empresa_id, email)
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: clientes
-- ─────────────────────────────────────────────────────────────
CREATE TABLE clientes (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID          NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    dni             VARCHAR(20),
    ruc             VARCHAR(20),                              -- ✅ añadido
    tipo_cliente    VARCHAR(20)   NOT NULL DEFAULT 'PERSONA', -- PERSONA | EMPRESA ✅ añadido
    nombre          VARCHAR(150)  NOT NULL,
    telefono        VARCHAR(20),
    direccion       VARCHAR(255),
    email           VARCHAR(150),
    fecha_registro  TIMESTAMP     NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_cliente_dni_empresa UNIQUE (empresa_id, dni)
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: proveedores
-- ─────────────────────────────────────────────────────────────
CREATE TABLE proveedores (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID          NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nombre          VARCHAR(150)  NOT NULL,
    ruc             VARCHAR(20),                              -- ✅ añadido
    telefono        VARCHAR(20),
    email           VARCHAR(150),                             -- ✅ añadido
    contacto        VARCHAR(100),                             -- ✅ añadido
    direccion       VARCHAR(255)
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: categorias
-- ─────────────────────────────────────────────────────────────
CREATE TABLE categorias (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID          NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nombre          VARCHAR(100)  NOT NULL,
    descripcion     TEXT
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: productos
-- ─────────────────────────────────────────────────────────────
CREATE TABLE productos (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID          NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    categoria_id    UUID          REFERENCES categorias(id),
    nombre          VARCHAR(200)  NOT NULL,
    codigo_barras   VARCHAR(50),                              -- ✅ añadido
    unidad_medida   VARCHAR(20)   NOT NULL DEFAULT 'UND',     -- ✅ KG|LT|MT|UND
    precio          DECIMAL(12,2) NOT NULL DEFAULT 0,
    costo           DECIMAL(12,2) NOT NULL DEFAULT 0,
    stock           INTEGER       NOT NULL DEFAULT 0,
    stock_minimo    INTEGER       NOT NULL DEFAULT 0,
    descripcion     TEXT,
    activo          BOOLEAN       NOT NULL DEFAULT TRUE,

    CONSTRAINT uq_producto_barras_empresa UNIQUE (empresa_id, codigo_barras)
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: inventario_movimientos
-- ─────────────────────────────────────────────────────────────
CREATE TABLE inventario_movimientos (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID          NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,  -- ✅ CRÍTICO añadido
    producto_id     UUID          NOT NULL REFERENCES productos(id),
    tipo            VARCHAR(20)   NOT NULL,  -- ENTRADA | SALIDA | AJUSTE
    cantidad        INTEGER       NOT NULL,
    motivo          TEXT,
    fecha           TIMESTAMP     NOT NULL DEFAULT NOW(),
    usuario_id      UUID          REFERENCES usuarios(id)
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: movimientos  (tabla central transaccional)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE movimientos (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID          NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    tipo            VARCHAR(30)   NOT NULL,  -- VENTA|COMPRA|SERVICIO|TRANSFERENCIA|GASTO|INGRESO
    cliente_id      UUID          REFERENCES clientes(id),
    usuario_id      UUID          REFERENCES usuarios(id),
    descripcion     TEXT,
    total           DECIMAL(12,2) NOT NULL DEFAULT 0,
    estado          VARCHAR(20)   NOT NULL DEFAULT 'COMPLETADO',  -- COMPLETADO|ANULADO|PENDIENTE
    fecha           TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: detalle_movimientos
-- ─────────────────────────────────────────────────────────────
CREATE TABLE detalle_movimientos (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    movimiento_id   UUID          NOT NULL REFERENCES movimientos(id) ON DELETE CASCADE,
    producto_id     UUID          REFERENCES productos(id),
    cantidad        INTEGER       NOT NULL DEFAULT 1,
    precio          DECIMAL(12,2) NOT NULL DEFAULT 0,
    descuento       DECIMAL(12,2) NOT NULL DEFAULT 0,           -- ✅ añadido
    impuesto_pct    DECIMAL(5,2)  NOT NULL DEFAULT 0,           -- ✅ IGV configurable
    subtotal        DECIMAL(12,2) NOT NULL DEFAULT 0            -- precio*cantidad - descuento
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: cajas
-- ─────────────────────────────────────────────────────────────
CREATE TABLE cajas (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id          UUID          NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    usuario_id          UUID          NOT NULL REFERENCES usuarios(id),
    fecha_apertura      TIMESTAMP     NOT NULL DEFAULT NOW(),
    fecha_cierre        TIMESTAMP,
    saldo_inicial       DECIMAL(12,2) NOT NULL DEFAULT 0,
    saldo_final         DECIMAL(12,2),
    diferencia_cierre   DECIMAL(12,2),                          -- ✅ añadido
    descripcion         VARCHAR(255),                           -- ✅ añadido
    estado              VARCHAR(20)   NOT NULL DEFAULT 'ABIERTA'  -- ABIERTA | CERRADA
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: caja_movimientos
-- ─────────────────────────────────────────────────────────────
CREATE TABLE caja_movimientos (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    caja_id         UUID          NOT NULL REFERENCES cajas(id) ON DELETE CASCADE,
    movimiento_id   UUID          REFERENCES movimientos(id),   -- ✅ vínculo con venta
    tipo            VARCHAR(20)   NOT NULL,  -- INGRESO | EGRESO
    descripcion     TEXT,
    monto           DECIMAL(12,2) NOT NULL DEFAULT 0,
    fecha           TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: pagos
-- ─────────────────────────────────────────────────────────────
CREATE TABLE pagos (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    movimiento_id       UUID          NOT NULL REFERENCES movimientos(id) ON DELETE CASCADE,
    metodo              VARCHAR(30)   NOT NULL,  -- EFECTIVO|YAPE|PLIN|TRANSFERENCIA|TARJETA
    monto               DECIMAL(12,2) NOT NULL DEFAULT 0,
    referencia_pago     VARCHAR(100),             -- ✅ nro de operación Yape/transferencia
    estado_pago         VARCHAR(20)   NOT NULL DEFAULT 'PAGADO',  -- PAGADO|PENDIENTE ✅
    fecha               TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: transferencias
-- ─────────────────────────────────────────────────────────────
CREATE TABLE transferencias (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    movimiento_id       UUID          NOT NULL REFERENCES movimientos(id) ON DELETE CASCADE,
    cliente_id          UUID          REFERENCES clientes(id),
    monto_transferido   DECIMAL(12,2) NOT NULL DEFAULT 0,
    comision            DECIMAL(12,2) NOT NULL DEFAULT 0,
    beneficiario        VARCHAR(150),
    destino             VARCHAR(150)
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: reportes_diarios
-- ─────────────────────────────────────────────────────────────
CREATE TABLE reportes_diarios (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID          NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    fecha           DATE          NOT NULL,
    ventas_totales  DECIMAL(12,2) NOT NULL DEFAULT 0,
    gastos_totales  DECIMAL(12,2) NOT NULL DEFAULT 0,
    ganancia        DECIMAL(12,2) NOT NULL DEFAULT 0,

    CONSTRAINT uq_reporte_empresa_fecha UNIQUE (empresa_id, fecha)
);

-- ─────────────────────────────────────────────────────────────
-- TABLA: logs  (auditoría)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id      UUID          REFERENCES empresas(id),      -- ✅ CRÍTICO añadido
    usuario_id      UUID          REFERENCES usuarios(id),
    accion          TEXT          NOT NULL,
    tabla_afectada  VARCHAR(100),                               -- ✅ añadido
    registro_id     UUID,                                       -- ✅ ID del registro modificado
    fecha           TIMESTAMP     NOT NULL DEFAULT NOW(),
    ip              VARCHAR(50)
);

-- ================================================================
-- ÍNDICES DE RENDIMIENTO
-- Todos los queries críticos filtran primero por empresa_id
-- ================================================================

-- usuarios
CREATE INDEX idx_usuarios_empresa         ON usuarios(empresa_id);
CREATE INDEX idx_usuarios_email           ON usuarios(email);

-- clientes
CREATE INDEX idx_clientes_empresa         ON clientes(empresa_id);
CREATE INDEX idx_clientes_empresa_nombre  ON clientes(empresa_id, nombre);

-- productos
CREATE INDEX idx_productos_empresa        ON productos(empresa_id);
CREATE INDEX idx_productos_categoria      ON productos(empresa_id, categoria_id);
CREATE INDEX idx_productos_stock          ON productos(empresa_id, activo, stock);

-- movimientos  (tabla más consultada del sistema)
CREATE INDEX idx_movimientos_empresa_fecha ON movimientos(empresa_id, fecha DESC);
CREATE INDEX idx_movimientos_empresa_tipo  ON movimientos(empresa_id, tipo);
CREATE INDEX idx_movimientos_cliente       ON movimientos(cliente_id);

-- detalle_movimientos
CREATE INDEX idx_detalle_movimiento        ON detalle_movimientos(movimiento_id);

-- inventario
CREATE INDEX idx_inventario_producto       ON inventario_movimientos(empresa_id, producto_id, fecha DESC);

-- cajas
CREATE INDEX idx_cajas_empresa_estado      ON cajas(empresa_id, estado);

-- caja_movimientos
CREATE INDEX idx_caja_movimientos_caja     ON caja_movimientos(caja_id);

-- pagos
CREATE INDEX idx_pagos_movimiento          ON pagos(movimiento_id);

-- logs
CREATE INDEX idx_logs_empresa_fecha        ON logs(empresa_id, fecha DESC);
CREATE INDEX idx_logs_usuario              ON logs(usuario_id, fecha DESC);
