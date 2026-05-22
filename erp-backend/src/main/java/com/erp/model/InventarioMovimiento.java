package com.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "inventario_movimientos")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class InventarioMovimiento {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Empresa empresa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Producto producto;

    @Column(nullable = false, length = 20)
    private String tipo;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(name = "stock_antes", nullable = false)
    private Integer stockAntes;

    @Column(name = "stock_despues", nullable = false)
    private Integer stockDespues;

    @Column(precision = 12, scale = 2)
    private BigDecimal costo;

    @Column(length = 255)
    private String motivo;

    @Column(name = "referencia_id")
    private UUID referenciaId;

    @Column(name = "fecha_movimiento", nullable = false, updatable = false)
    private LocalDateTime fechaMovimiento = LocalDateTime.now();

    public InventarioMovimiento() {}

    public UUID getId()                                  { return id; }
    public void setId(UUID id)                           { this.id = id; }
    public Empresa getEmpresa()                          { return empresa; }
    public void setEmpresa(Empresa empresa)              { this.empresa = empresa; }
    public Producto getProducto()                        { return producto; }
    public void setProducto(Producto producto)           { this.producto = producto; }
    public String getTipo()                              { return tipo; }
    public void setTipo(String tipo)                     { this.tipo = tipo; }
    public Integer getCantidad()                         { return cantidad; }
    public void setCantidad(Integer cantidad)            { this.cantidad = cantidad; }
    public Integer getStockAntes()                       { return stockAntes; }
    public void setStockAntes(Integer stockAntes)        { this.stockAntes = stockAntes; }
    public Integer getStockDespues()                     { return stockDespues; }
    public void setStockDespues(Integer stockDespues)    { this.stockDespues = stockDespues; }
    public BigDecimal getCosto()                         { return costo; }
    public void setCosto(BigDecimal costo)               { this.costo = costo; }
    public String getMotivo()                            { return motivo; }
    public void setMotivo(String motivo)                 { this.motivo = motivo; }
    public UUID getReferenciaId()                        { return referenciaId; }
    public void setReferenciaId(UUID referenciaId)       { this.referenciaId = referenciaId; }
    public LocalDateTime getFechaMovimiento()            { return fechaMovimiento; }
}