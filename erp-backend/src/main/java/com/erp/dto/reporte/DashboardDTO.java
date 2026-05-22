package com.erp.dto.reporte;

import java.math.BigDecimal;

// ── Dashboard principal ───────────────────────────────────────────────────────
public class DashboardDTO {

    private Long     totalClientes;
    private Long     totalProductos;
    private Long     productosStockBajo;
    private BigDecimal ventasHoy;
    private Long     cantVentasHoy;
    private BigDecimal ventasMes;
    private Long     cantVentasMes;
    private BigDecimal cajaActual;   // saldo de la caja abierta (null si no hay)

    public DashboardDTO() {}

    public Long getTotalClientes()              { return totalClientes; }
    public void setTotalClientes(Long v)        { this.totalClientes = v; }
    public Long getTotalProductos()             { return totalProductos; }
    public void setTotalProductos(Long v)       { this.totalProductos = v; }
    public Long getProductosStockBajo()         { return productosStockBajo; }
    public void setProductosStockBajo(Long v)   { this.productosStockBajo = v; }
    public BigDecimal getVentasHoy()            { return ventasHoy; }
    public void setVentasHoy(BigDecimal v)      { this.ventasHoy = v; }
    public Long getCantVentasHoy()              { return cantVentasHoy; }
    public void setCantVentasHoy(Long v)        { this.cantVentasHoy = v; }
    public BigDecimal getVentasMes()            { return ventasMes; }
    public void setVentasMes(BigDecimal v)      { this.ventasMes = v; }
    public Long getCantVentasMes()              { return cantVentasMes; }
    public void setCantVentasMes(Long v)        { this.cantVentasMes = v; }
    public BigDecimal getCajaActual()           { return cajaActual; }
    public void setCajaActual(BigDecimal v)     { this.cajaActual = v; }
}
