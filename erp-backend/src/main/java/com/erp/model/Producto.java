package com.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "productos")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Empresa empresa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Categoria categoria;

    @Column(nullable = false)
    private String nombre;

    private String descripcion;

    @Column(name = "codigo_barras")
    private String codigoBarras;

    // La DB tiene ambas columnas: unidad_medida (V1) y unidad (ALTER TABLE)
    // Mapeamos a unidad_medida que es la columna original
    @Column(name = "unidad_medida")
    private String unidad;

    // precio_venta es la columna correcta para el precio de venta
    @Column(name = "precio_venta")
    private BigDecimal precioVenta;

    private BigDecimal costo;

    @Column(name = "stock")
    private Integer stock = 0;

    @Column(name = "stock_minimo")
    private Integer stockMinimo = 0;

    private boolean activo = true;

    @Column(name = "fecha_creacion")
    private LocalDateTime fechaCreacion;

    @PrePersist
    public void prePersist() {
        if (fechaCreacion == null) fechaCreacion = LocalDateTime.now();
    }

    public boolean tieneStockBajo() {
        return stock != null && stockMinimo != null && stock <= stockMinimo;
    }

    public Producto() {}

    // ─── Getters y Setters ─────────────────────────────────────────────────
    public UUID getId()                                         { return id; }
    public void setId(UUID id)                                  { this.id = id; }
    public Empresa getEmpresa()                                 { return empresa; }
    public void setEmpresa(Empresa empresa)                     { this.empresa = empresa; }
    public Categoria getCategoria()                             { return categoria; }
    public void setCategoria(Categoria categoria)               { this.categoria = categoria; }
    public String getNombre()                                   { return nombre; }
    public void setNombre(String nombre)                        { this.nombre = nombre; }
    public String getDescripcion()                              { return descripcion; }
    public void setDescripcion(String descripcion)              { this.descripcion = descripcion; }
    public String getCodigoBarras()                             { return codigoBarras; }
    public void setCodigoBarras(String codigoBarras)            { this.codigoBarras = codigoBarras; }

    // unidad / unidadMedida — ambos nombres apuntan al mismo campo
    public String getUnidad()                                   { return unidad; }
    public void setUnidad(String unidad)                        { this.unidad = unidad; }
    public String getUnidadMedida()                             { return unidad; }
    public void setUnidadMedida(String unidad)                  { this.unidad = unidad; }

    public BigDecimal getPrecioVenta()                          { return precioVenta; }
    public void setPrecioVenta(BigDecimal precioVenta)          { this.precioVenta = precioVenta; }

    // Alias getPrecio() / setPrecio() — requerido por ProductoService y VentaService
    public BigDecimal getPrecio()                               { return precioVenta; }
    public void setPrecio(BigDecimal precio)                    { this.precioVenta = precio; }

    public BigDecimal getCosto()                                { return costo; }
    public void setCosto(BigDecimal costo)                      { this.costo = costo; }
    public Integer getStock()                                   { return stock; }
    public void setStock(Integer stock)                         { this.stock = stock; }
    public Integer getStockMinimo()                             { return stockMinimo; }
    public void setStockMinimo(Integer stockMinimo)             { this.stockMinimo = stockMinimo; }
    public boolean isActivo()                                   { return activo; }
    public void setActivo(boolean activo)                       { this.activo = activo; }

    // Alias getActivo() — requerido por ProductoService
    public boolean getActivo()                                  { return activo; }

    public LocalDateTime getFechaCreacion()                     { return fechaCreacion; }
    public void setFechaCreacion(LocalDateTime fechaCreacion)   { this.fechaCreacion = fechaCreacion; }
}