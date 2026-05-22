package com.erp.dto.venta;

import java.math.BigDecimal;
import java.util.List;

/**
 * Body del POST /ventas
 * {
 *   "clienteId": "uuid opcional",
 *   "tipoPago": "CONTADO",
 *   "descuento": 0,
 *   "observacion": "...",
 *   "detalles": [
 *     { "productoId": "uuid", "cantidad": 2, "precioUnitario": 25.50, "descuento": 0 }
 *   ]
 * }
 */
public class VentaRequest {

    private String clienteId;    // opcional — venta sin cliente (consumidor final)
    private String tipoPago;     // CONTADO | CREDITO
    private BigDecimal descuento = BigDecimal.ZERO;
    private String observacion;
    private List<DetalleRequest> detalles;

    public static class DetalleRequest {
        private String productoId;
        private Integer cantidad;
        private BigDecimal precioUnitario;
        private BigDecimal descuento = BigDecimal.ZERO;

        public String getProductoId()                    { return productoId; }
        public void setProductoId(String p)              { this.productoId = p; }
        public Integer getCantidad()                     { return cantidad; }
        public void setCantidad(Integer cantidad)        { this.cantidad = cantidad; }
        public BigDecimal getPrecioUnitario()            { return precioUnitario; }
        public void setPrecioUnitario(BigDecimal p)      { this.precioUnitario = p; }
        public BigDecimal getDescuento()                 { return descuento; }
        public void setDescuento(BigDecimal descuento)   { this.descuento = descuento; }
    }

    public String getClienteId()                         { return clienteId; }
    public void setClienteId(String clienteId)           { this.clienteId = clienteId; }
    public String getTipoPago()                          { return tipoPago; }
    public void setTipoPago(String tipoPago)             { this.tipoPago = tipoPago; }
    public BigDecimal getDescuento()                     { return descuento; }
    public void setDescuento(BigDecimal descuento)       { this.descuento = descuento; }
    public String getObservacion()                       { return observacion; }
    public void setObservacion(String observacion)       { this.observacion = observacion; }
    public List<DetalleRequest> getDetalles()            { return detalles; }
    public void setDetalles(List<DetalleRequest> d)      { this.detalles = d; }
}
