package com.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "detalle_ventas")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class DetalleVenta {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnore  // evita referencia circular Venta → DetalleVenta → Venta
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "venta_id", nullable = false)
    private Venta venta;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Producto producto;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(name = "precio_unitario", nullable = false, precision = 12, scale = 2)
    private BigDecimal precioUnitario;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal descuento = BigDecimal.ZERO;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal subtotal;

    public DetalleVenta() {}

    public void calcularSubtotal() {
        BigDecimal base = precioUnitario.multiply(BigDecimal.valueOf(cantidad));
        BigDecimal descuentoMonto = base.multiply(descuento).divide(BigDecimal.valueOf(100));
        this.subtotal = base.subtract(descuentoMonto);
    }

    public UUID getId()                                  { return id; }
    public void setId(UUID id)                           { this.id = id; }
    public Venta getVenta()                              { return venta; }
    public void setVenta(Venta venta)                    { this.venta = venta; }
    public Producto getProducto()                        { return producto; }
    public void setProducto(Producto producto)           { this.producto = producto; }
    public Integer getCantidad()                         { return cantidad; }
    public void setCantidad(Integer cantidad)            { this.cantidad = cantidad; }
    public BigDecimal getPrecioUnitario()                { return precioUnitario; }
    public void setPrecioUnitario(BigDecimal p)          { this.precioUnitario = p; }
    public BigDecimal getDescuento()                     { return descuento; }
    public void setDescuento(BigDecimal descuento)       { this.descuento = descuento; }
    public BigDecimal getSubtotal()                      { return subtotal; }
    public void setSubtotal(BigDecimal subtotal)         { this.subtotal = subtotal; }
}