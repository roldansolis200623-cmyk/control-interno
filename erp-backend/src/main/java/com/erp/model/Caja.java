package com.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "cajas")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Caja {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Empresa empresa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler",
            "authorities", "password", "username",
            "accountNonExpired", "accountNonLocked", "credentialsNonExpired", "enabled"})
    private Usuario usuario;

    @Column(nullable = false, length = 20)
    private String estado = "ABIERTA";

    @Column(name = "monto_apertura", nullable = false, precision = 12, scale = 2)
    private BigDecimal montoApertura = BigDecimal.ZERO;

    @Column(name = "monto_cierre", precision = 12, scale = 2)
    private BigDecimal montoCierre;

    @Column(name = "total_ventas", precision = 12, scale = 2)
    private BigDecimal totalVentas = BigDecimal.ZERO;

    @Column(name = "diferencia_cierre", precision = 12, scale = 2)
    private BigDecimal diferenciaCierre;

    @Column(length = 255)
    private String descripcion;

    @Column(name = "fecha_apertura", nullable = false, updatable = false)
    private LocalDateTime fechaApertura = LocalDateTime.now();

    @Column(name = "fecha_cierre")
    private LocalDateTime fechaCierre;

    public Caja() {}

    public UUID getId()                                      { return id; }
    public void setId(UUID id)                               { this.id = id; }
    public Empresa getEmpresa()                              { return empresa; }
    public void setEmpresa(Empresa empresa)                  { this.empresa = empresa; }
    public Usuario getUsuario()                              { return usuario; }
    public void setUsuario(Usuario usuario)                  { this.usuario = usuario; }
    public String getEstado()                                { return estado; }
    public void setEstado(String estado)                     { this.estado = estado; }
    public BigDecimal getMontoApertura()                     { return montoApertura; }
    public void setMontoApertura(BigDecimal m)               { this.montoApertura = m; }
    public BigDecimal getMontoCierre()                       { return montoCierre; }
    public void setMontoCierre(BigDecimal m)                 { this.montoCierre = m; }
    public BigDecimal getTotalVentas()                       { return totalVentas; }
    public void setTotalVentas(BigDecimal t)                 { this.totalVentas = t; }
    public BigDecimal getDiferenciaCierre()                  { return diferenciaCierre; }
    public void setDiferenciaCierre(BigDecimal d)            { this.diferenciaCierre = d; }
    public String getDescripcion()                           { return descripcion; }
    public void setDescripcion(String descripcion)           { this.descripcion = descripcion; }
    public LocalDateTime getFechaApertura()                  { return fechaApertura; }
    public LocalDateTime getFechaCierre()                    { return fechaCierre; }
    public void setFechaCierre(LocalDateTime fechaCierre)    { this.fechaCierre = fechaCierre; }
}