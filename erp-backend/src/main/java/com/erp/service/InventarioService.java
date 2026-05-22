package com.erp.service;

import com.erp.common.TenantContext;
import com.erp.exception.BusinessException;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.*;
import com.erp.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class InventarioService {

    private final InventarioMovimientoRepository movimientoRepository;
    private final ProductoRepository             productoRepository;
    private final EmpresaRepository              empresaRepository;

    public InventarioService(InventarioMovimientoRepository movimientoRepository,
                             ProductoRepository productoRepository,
                             EmpresaRepository empresaRepository) {
        this.movimientoRepository = movimientoRepository;
        this.productoRepository   = productoRepository;
        this.empresaRepository    = empresaRepository;
    }

    // ── Kardex de un producto ─────────────────────────────────────────────
    public Page<InventarioMovimiento> kardex(UUID productoId, Pageable pageable) {
        return movimientoRepository
                .findByProductoIdOrderByFechaMovimientoDesc(productoId, pageable);
    }

    // ── Todos los movimientos de la empresa ───────────────────────────────
    public Page<InventarioMovimiento> listar(Pageable pageable) {
        return movimientoRepository
                .findByEmpresaIdOrderByFechaMovimientoDesc(TenantContext.get(), pageable);
    }

    // ── Movimientos por tipo ──────────────────────────────────────────────
    public List<InventarioMovimiento> porTipo(String tipo) {
        return movimientoRepository.findByTipo(TenantContext.get(), tipo);
    }

    // ── ENTRADA de stock (compra, devolución) ─────────────────────────────
    @Transactional
    public InventarioMovimiento entrada(UUID productoId, Integer cantidad,
                                        BigDecimal costo, String motivo) {
        return registrar(productoId, "ENTRADA", cantidad, costo, motivo, null);
    }

    // ── AJUSTE de stock (inventario físico) ───────────────────────────────
    @Transactional
    public InventarioMovimiento ajuste(UUID productoId, Integer nuevoStock, String motivo) {
        UUID empresaId = TenantContext.get();
        Producto producto = buscarProducto(productoId, empresaId);

        int diferencia = nuevoStock - producto.getStock();
        String tipo = diferencia >= 0 ? "ENTRADA" : "SALIDA";

        return registrar(productoId, "AJUSTE", Math.abs(diferencia), null, motivo, null);
    }

    // ── Método interno — registra cualquier movimiento ────────────────────
    @Transactional
    public InventarioMovimiento registrar(UUID productoId, String tipo,
                                          Integer cantidad, BigDecimal costo,
                                          String motivo, UUID referenciaId) {
        UUID empresaId = TenantContext.get();

        if (cantidad <= 0) {
            throw new BusinessException("La cantidad debe ser mayor a 0");
        }

        Producto producto = buscarProducto(productoId, empresaId);
        Empresa empresa = empresaRepository.findById(empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa", empresaId));

        int stockAntes = producto.getStock();
        int stockDespues;

        switch (tipo) {
            case "ENTRADA":
                stockDespues = stockAntes + cantidad;
                break;
            case "SALIDA":
                if (stockAntes < cantidad) {
                    throw new BusinessException("Stock insuficiente: disponible " + stockAntes);
                }
                stockDespues = stockAntes - cantidad;
                break;
            case "AJUSTE":
                stockDespues = stockAntes + cantidad; // ya viene la diferencia calculada
                break;
            default:
                throw new BusinessException("Tipo inválido: use ENTRADA, SALIDA o AJUSTE");
        }

        // Actualiza el stock del producto
        producto.setStock(stockDespues);
        if (costo != null) producto.setCosto(costo);
        productoRepository.save(producto);

        // Registra el movimiento en el Kardex
        InventarioMovimiento mov = new InventarioMovimiento();
        mov.setEmpresa(empresa);
        mov.setProducto(producto);
        mov.setTipo(tipo);
        mov.setCantidad(cantidad);
        mov.setStockAntes(stockAntes);
        mov.setStockDespues(stockDespues);
        mov.setCosto(costo);
        mov.setMotivo(motivo);
        mov.setReferenciaId(referenciaId);

        return movimientoRepository.save(mov);
    }

    private Producto buscarProducto(UUID productoId, UUID empresaId) {
        Producto producto = productoRepository.findById(productoId)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", productoId));
        if (!producto.getEmpresa().getId().equals(empresaId)) {
            throw new ResourceNotFoundException("Producto", productoId);
        }
        return producto;
    }
}
