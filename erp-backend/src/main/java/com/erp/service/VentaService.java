package com.erp.service;

import com.erp.common.TenantContext;
import com.erp.dto.venta.VentaRequest;
import com.erp.exception.BusinessException;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.*;
import com.erp.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class VentaService {

    private static final BigDecimal IGV_PCT = new BigDecimal("0.18"); // 18%

    private final VentaRepository    ventaRepository;
    private final ProductoRepository productoRepository;
    private final ClienteRepository  clienteRepository;
    private final UsuarioRepository  usuarioRepository;
    private final EmpresaRepository  empresaRepository;

    public VentaService(VentaRepository ventaRepository,
                        ProductoRepository productoRepository,
                        ClienteRepository clienteRepository,
                        UsuarioRepository usuarioRepository,
                        EmpresaRepository empresaRepository) {
        this.ventaRepository    = ventaRepository;
        this.productoRepository = productoRepository;
        this.clienteRepository  = clienteRepository;
        this.usuarioRepository  = usuarioRepository;
        this.empresaRepository  = empresaRepository;
    }

    // ── Historial paginado ────────────────────────────────────────────────
    public Page<Venta> listar(Pageable pageable) {
        return ventaRepository.findByEmpresaIdOrderByFechaVentaDesc(
                TenantContext.get(), pageable);
    }

    // ── Ventas de hoy ─────────────────────────────────────────────────────
    public Page<Venta> ventasHoy(Pageable pageable) {
        UUID empresaId = TenantContext.get();
        LocalDateTime inicio = LocalDate.now().atStartOfDay();
        LocalDateTime fin    = inicio.plusDays(1).minusSeconds(1);
        return ventaRepository.findByFecha(empresaId, inicio, fin, pageable);
    }

    // ── Total vendido hoy ─────────────────────────────────────────────────
    public BigDecimal totalHoy() {
        UUID empresaId = TenantContext.get();
        LocalDateTime inicio = LocalDate.now().atStartOfDay();
        LocalDateTime fin    = inicio.plusDays(1).minusSeconds(1);
        return ventaRepository.totalVentasPorFecha(empresaId, inicio, fin);
    }

    public Venta buscarPorId(UUID id) {
        UUID empresaId = TenantContext.get();
        Venta venta = ventaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venta", id));
        if (!venta.getEmpresa().getId().equals(empresaId)) {
            throw new ResourceNotFoundException("Venta", id);
        }
        return venta;
    }

    // ── REGISTRAR VENTA — lógica principal ───────────────────────────────
    @Transactional
    public Venta registrar(VentaRequest req) {
        UUID empresaId = TenantContext.get();

        if (req.getDetalles() == null || req.getDetalles().isEmpty()) {
            throw new BusinessException("La venta debe tener al menos un producto");
        }

        Empresa empresa = empresaRepository.findById(empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa", empresaId));

        // Obtiene el usuario logueado desde Spring Security
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException("Usuario no encontrado"));

        Venta venta = new Venta();
        venta.setEmpresa(empresa);
        venta.setUsuario(usuario);
        venta.setTipoPago(req.getTipoPago() != null ? req.getTipoPago() : "CONTADO");
        venta.setObservacion(req.getObservacion());
        venta.setDescuento(req.getDescuento() != null ? req.getDescuento() : BigDecimal.ZERO);

        // Asigna cliente si se indicó
        if (req.getClienteId() != null && !req.getClienteId().isBlank()) {
            Cliente cliente = clienteRepository.findById(UUID.fromString(req.getClienteId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente",
                            UUID.fromString(req.getClienteId())));
            venta.setCliente(cliente);
        }

        // ── Procesa cada línea del detalle ────────────────────────────────
        BigDecimal subtotalVenta = BigDecimal.ZERO;

        for (VentaRequest.DetalleRequest dr : req.getDetalles()) {
            Producto producto = productoRepository
                    .findById(UUID.fromString(dr.getProductoId()))
                    .orElseThrow(() -> new ResourceNotFoundException("Producto",
                            UUID.fromString(dr.getProductoId())));

            // Verifica stock suficiente
            if (producto.getStock() < dr.getCantidad()) {
                throw new BusinessException(
                        "Stock insuficiente para: " + producto.getNombre() +
                        " (disponible: " + producto.getStock() + ")");
            }

            // Descuenta el stock
            producto.setStock(producto.getStock() - dr.getCantidad());
            productoRepository.save(producto);

            // Construye el detalle
            DetalleVenta detalle = new DetalleVenta();
            detalle.setVenta(venta);
            detalle.setProducto(producto);
            detalle.setCantidad(dr.getCantidad());
            detalle.setPrecioUnitario(
                    dr.getPrecioUnitario() != null ? dr.getPrecioUnitario() : producto.getPrecio());
            detalle.setDescuento(dr.getDescuento() != null ? dr.getDescuento() : BigDecimal.ZERO);
            detalle.calcularSubtotal();

            venta.getDetalles().add(detalle);
            subtotalVenta = subtotalVenta.add(detalle.getSubtotal());
        }

        // ── Calcula totales ───────────────────────────────────────────────
        // subtotal sin IGV = subtotalVenta / 1.18
        BigDecimal subtotalSinIgv = subtotalVenta.divide(
                BigDecimal.ONE.add(IGV_PCT), 2, RoundingMode.HALF_UP);
        BigDecimal igvMonto  = subtotalVenta.subtract(subtotalSinIgv)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalFinal = subtotalVenta.subtract(
                venta.getDescuento()).setScale(2, RoundingMode.HALF_UP);

        venta.setSubtotal(subtotalSinIgv);
        venta.setIgv(igvMonto);
        venta.setTotal(totalFinal);

        // Número de venta autogenerado: V-000001
        Long count = ventaRepository.countByEmpresaId(empresaId);
        venta.setNumeroVenta(String.format("V-%06d", count + 1));

        return ventaRepository.save(venta);
    }

    // ── ANULAR VENTA — devuelve el stock ──────────────────────────────────
    @Transactional
    public Venta anular(UUID id) {
        Venta venta = buscarPorId(id);

        if ("ANULADO".equals(venta.getEstado())) {
            throw new BusinessException("La venta ya está anulada");
        }

        // Devuelve stock a cada producto
        for (DetalleVenta detalle : venta.getDetalles()) {
            Producto producto = detalle.getProducto();
            producto.setStock(producto.getStock() + detalle.getCantidad());
            productoRepository.save(producto);
        }

        venta.setEstado("ANULADO");
        return ventaRepository.save(venta);
    }
}
