package com.erp.dto.dashboard;

import java.math.BigDecimal;

/**
 * Resumen de ventas por período para reportes
 */
public class VentaResumenDTO {

    private String     periodo;     // fecha, semana, mes
    private Long       cantidad;
    private BigDecimal subtotal;
    private BigDecimal igv;
    private BigDecimal total;

    public VentaResumenDTO() {}

    public VentaResumenDTO(String periodo, Long cantidad,
                           BigDecimal subtotal, BigDecimal igv, BigDecimal total) {
        this.periodo  = periodo;
        this.cantidad = cantidad;
        this.subtotal = subtotal;
        this.igv      = igv;
        this.total    = total;
    }

    public String getPeriodo()                   { return periodo; }
    public void setPeriodo(String periodo)       { this.periodo = periodo; }
    public Long getCantidad()                    { return cantidad; }
    public void setCantidad(Long cantidad)       { this.cantidad = cantidad; }
    public BigDecimal getSubtotal()              { return subtotal; }
    public void setSubtotal(BigDecimal s)        { this.subtotal = s; }
    public BigDecimal getIgv()                   { return igv; }
    public void setIgv(BigDecimal igv)           { this.igv = igv; }
    public BigDecimal getTotal()                 { return total; }
    public void setTotal(BigDecimal total)       { this.total = total; }
}
