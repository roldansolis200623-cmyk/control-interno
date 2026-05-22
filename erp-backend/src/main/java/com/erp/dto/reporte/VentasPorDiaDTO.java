package com.erp.dto.reporte;

import java.math.BigDecimal;
import java.time.LocalDate;

public class VentasPorDiaDTO {

    private LocalDate  fecha;
    private Long       cantidad;
    private BigDecimal total;

    public VentasPorDiaDTO() {}

    public VentasPorDiaDTO(LocalDate fecha, Long cantidad, BigDecimal total) {
        this.fecha    = fecha;
        this.cantidad = cantidad;
        this.total    = total;
    }

    public LocalDate  getFecha()           { return fecha; }
    public void       setFecha(LocalDate v){ this.fecha = v; }
    public Long       getCantidad()        { return cantidad; }
    public void       setCantidad(Long v)  { this.cantidad = v; }
    public BigDecimal getTotal()           { return total; }
    public void       setTotal(BigDecimal v){ this.total = v; }
}
