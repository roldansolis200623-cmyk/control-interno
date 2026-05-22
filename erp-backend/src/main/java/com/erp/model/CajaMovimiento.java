package com.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "caja_movimientos")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class CajaMovimiento {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "caja_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Caja caja;

    @Column(nullable = false, length = 20)
    private String tipo;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal monto;

    @Column(length = 255)
    private String concepto;

    @Column(name = "fecha_movimiento", nullable = false, updatable = false)
    private LocalDateTime fechaMovimiento = LocalDateTime.now();

    public CajaMovimiento() {}

    public UUID getId()                                  { return id; }
    public void setId(UUID id)                           { this.id = id; }
    public Caja getCaja()                                { return caja; }
    public void setCaja(Caja caja)                       { this.caja = caja; }
    public String getTipo()                              { return tipo; }
    public void setTipo(String tipo)                     { this.tipo = tipo; }
    public BigDecimal getMonto()                         { return monto; }
    public void setMonto(BigDecimal monto)               { this.monto = monto; }
    public String getConcepto()                          { return concepto; }
    public void setConcepto(String concepto)             { this.concepto = concepto; }
    public LocalDateTime getFechaMovimiento()            { return fechaMovimiento; }
}