package com.erp.dto.reporte;

import java.math.BigDecimal;
import java.util.UUID;

public class ProductoMasVendidoDTO {

    private UUID       productoId;
    private String     nombre;
    private Long       cantidadVendida;
    private BigDecimal totalGenerado;

    public ProductoMasVendidoDTO() {}

    public ProductoMasVendidoDTO(UUID productoId, String nombre,
                                  Long cantidadVendida, BigDecimal totalGenerado) {
        this.productoId      = productoId;
        this.nombre          = nombre;
        this.cantidadVendida = cantidadVendida;
        this.totalGenerado   = totalGenerado;
    }

    public UUID       getProductoId()               { return productoId; }
    public void       setProductoId(UUID v)         { this.productoId = v; }
    public String     getNombre()                   { return nombre; }
    public void       setNombre(String v)           { this.nombre = v; }
    public Long       getCantidadVendida()          { return cantidadVendida; }
    public void       setCantidadVendida(Long v)    { this.cantidadVendida = v; }
    public BigDecimal getTotalGenerado()            { return totalGenerado; }
    public void       setTotalGenerado(BigDecimal v){ this.totalGenerado = v; }
}
