package com.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "ventas")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Venta {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Empresa empresa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Cliente cliente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler",
            "authorities", "password", "username",
            "accountNonExpired", "accountNonLocked", "credentialsNonExpired", "enabled"})
    private Usuario usuario;

    @Column(name = "numero_venta", length = 20)
    private String numeroVenta;

    @Column(name = "tipo_pago", nullable = false, length = 20)
    private String tipoPago = "CONTADO";

    @Column(nullable = false, length = 20)
    private String estado = "PAGADO";

    @Column(name = "subtotal", nullable = false, precision = 12, scale = 2)
    private BigDecimal subtotal = BigDecimal.ZERO;

    @Column(name = "igv", nullable = false, precision = 12, scale = 2)
    private BigDecimal igv = BigDecimal.ZERO;

    @Column(name = "descuento", nullable = false, precision = 12, scale = 2)
    private BigDecimal descuento = BigDecimal.ZERO;

    @Column(name = "total", nullable = false, precision = 12, scale = 2)
    private BigDecimal total = BigDecimal.ZERO;

    @Column(columnDefinition = "text")
    private String observacion;

    @Column(name = "fecha_venta", nullable = false, updatable = false)
    private LocalDateTime fechaVenta = LocalDateTime.now();

    @OneToMany(mappedBy = "venta", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties({"venta", "hibernateLazyInitializer", "handler"})
    private List<DetalleVenta> detalles = new ArrayList<>();

    public Venta() {}

    public UUID getId()                              { return id; }
    public void setId(UUID id)                       { this.id = id; }
    public Empresa getEmpresa()                      { return empresa; }
    public void setEmpresa(Empresa empresa)          { this.empresa = empresa; }
    public Cliente getCliente()                      { return cliente; }
    public void setCliente(Cliente cliente)          { this.cliente = cliente; }
    public Usuario getUsuario()                      { return usuario; }
    public void setUsuario(Usuario usuario)          { this.usuario = usuario; }
    public String getNumeroVenta()                   { return numeroVenta; }
    public void setNumeroVenta(String n)             { this.numeroVenta = n; }
    public String getTipoPago()                      { return tipoPago; }
    public void setTipoPago(String tipoPago)         { this.tipoPago = tipoPago; }
    public String getEstado()                        { return estado; }
    public void setEstado(String estado)             { this.estado = estado; }
    public BigDecimal getSubtotal()                  { return subtotal; }
    public void setSubtotal(BigDecimal subtotal)     { this.subtotal = subtotal; }
    public BigDecimal getIgv()                       { return igv; }
    public void setIgv(BigDecimal igv)               { this.igv = igv; }
    public BigDecimal getDescuento()                 { return descuento; }
    public void setDescuento(BigDecimal descuento)   { this.descuento = descuento; }
    public BigDecimal getTotal()                     { return total; }
    public void setTotal(BigDecimal total)           { this.total = total; }
    public String getObservacion()                   { return observacion; }
    public void setObservacion(String observacion)   { this.observacion = observacion; }
    public LocalDateTime getFechaVenta()             { return fechaVenta; }
    public List<DetalleVenta> getDetalles()          { return detalles; }
    public void setDetalles(List<DetalleVenta> d)    { this.detalles = d; }
}