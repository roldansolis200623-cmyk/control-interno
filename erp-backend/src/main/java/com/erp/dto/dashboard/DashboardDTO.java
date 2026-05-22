package com.erp.dto.dashboard;

import java.math.BigDecimal;

/**
 * Resumen del dashboard principal
 */
public class DashboardDTO {

    private BigDecimal totalVentasHoy;
    private Long       cantidadVentasHoy;
    private BigDecimal totalVentasMes;
    private Long       cantidadVentasMes;
    private Long       totalClientes;
    private Long       totalProductos;
    private Long       productosStockBajo;
    private Boolean    cajaAbierta;
    private BigDecimal saldoCaja;

    public DashboardDTO() {}

    public BigDecimal getTotalVentasHoy()                      { return totalVentasHoy; }
    public void setTotalVentasHoy(BigDecimal t)                { this.totalVentasHoy = t; }
    public Long getCantidadVentasHoy()                         { return cantidadVentasHoy; }
    public void setCantidadVentasHoy(Long c)                   { this.cantidadVentasHoy = c; }
    public BigDecimal getTotalVentasMes()                      { return totalVentasMes; }
    public void setTotalVentasMes(BigDecimal t)                { this.totalVentasMes = t; }
    public Long getCantidadVentasMes()                         { return cantidadVentasMes; }
    public void setCantidadVentasMes(Long c)                   { this.cantidadVentasMes = c; }
    public Long getTotalClientes()                             { return totalClientes; }
    public void setTotalClientes(Long t)                       { this.totalClientes = t; }
    public Long getTotalProductos()                            { return totalProductos; }
    public void setTotalProductos(Long t)                      { this.totalProductos = t; }
    public Long getProductosStockBajo()                        { return productosStockBajo; }
    public void setProductosStockBajo(Long p)                  { this.productosStockBajo = p; }
    public Boolean getCajaAbierta()                            { return cajaAbierta; }
    public void setCajaAbierta(Boolean c)                      { this.cajaAbierta = c; }
    public BigDecimal getSaldoCaja()                           { return saldoCaja; }
    public void setSaldoCaja(BigDecimal s)                     { this.saldoCaja = s; }
}
