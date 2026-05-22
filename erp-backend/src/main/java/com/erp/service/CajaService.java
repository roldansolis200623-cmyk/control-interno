package com.erp.service;

import com.erp.common.TenantContext;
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
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class CajaService {

    private final CajaRepository            cajaRepository;
    private final CajaMovimientoRepository  movimientoRepository;
    private final EmpresaRepository         empresaRepository;
    private final UsuarioRepository         usuarioRepository;
    private final VentaRepository           ventaRepository;

    public CajaService(CajaRepository cajaRepository,
                       CajaMovimientoRepository movimientoRepository,
                       EmpresaRepository empresaRepository,
                       UsuarioRepository usuarioRepository,
                       VentaRepository ventaRepository) {
        this.cajaRepository      = cajaRepository;
        this.movimientoRepository = movimientoRepository;
        this.empresaRepository   = empresaRepository;
        this.usuarioRepository   = usuarioRepository;
        this.ventaRepository     = ventaRepository;
    }

    // ── Caja actualmente abierta ──────────────────────────────────────────
    public Caja cajaActual() {
        UUID empresaId = TenantContext.get();
        return cajaRepository.findByEmpresaIdAndEstado(empresaId, "ABIERTA")
                .orElseThrow(() -> new BusinessException("No hay caja abierta en este momento"));
    }

    // ── Historial de cajas ────────────────────────────────────────────────
    public Page<Caja> historial(Pageable pageable) {
        return cajaRepository.findByEmpresaIdOrderByFechaAperturaDesc(
                TenantContext.get(), pageable);
    }

    // ── Movimientos de una caja ───────────────────────────────────────────
    public List<CajaMovimiento> movimientos(UUID cajaId) {
        return movimientoRepository.findByCajaIdOrderByFechaMovimientoDesc(cajaId);
    }

    // ── ABRIR CAJA ────────────────────────────────────────────────────────
    @Transactional
    public Caja abrir(BigDecimal montoApertura, String descripcion) {
        UUID empresaId = TenantContext.get();

        // Verifica que no haya otra caja abierta
        cajaRepository.findByEmpresaIdAndEstado(empresaId, "ABIERTA")
                .ifPresent(c -> { throw new BusinessException("Ya hay una caja abierta"); });

        Empresa empresa = empresaRepository.findById(empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa", empresaId));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException("Usuario no encontrado"));

        Caja caja = new Caja();
        caja.setEmpresa(empresa);
        caja.setUsuario(usuario);
        caja.setMontoApertura(montoApertura != null ? montoApertura : BigDecimal.ZERO);
        caja.setDescripcion(descripcion);
        caja.setEstado("ABIERTA");

        return cajaRepository.save(caja);
    }

    // ── CERRAR CAJA ───────────────────────────────────────────────────────
    @Transactional
    public Caja cerrar(BigDecimal montoCierre) {
        Caja caja = cajaActual();

        // Calcula total ventas del período de caja
        BigDecimal totalVentas = ventaRepository.totalVentasPorFecha(
                TenantContext.get(),
                caja.getFechaApertura(),
                LocalDateTime.now()
        );

        BigDecimal diferencia = montoCierre
                .subtract(caja.getMontoApertura())
                .subtract(totalVentas != null ? totalVentas : BigDecimal.ZERO);

        caja.setMontoCierre(montoCierre);
        caja.setTotalVentas(totalVentas != null ? totalVentas : BigDecimal.ZERO);
        caja.setDiferenciaCierre(diferencia);
        caja.setEstado("CERRADA");
        caja.setFechaCierre(LocalDateTime.now());

        return cajaRepository.save(caja);
    }

    // ── REGISTRAR MOVIMIENTO (ingreso/egreso manual) ──────────────────────
    @Transactional
    public CajaMovimiento registrarMovimiento(String tipo, BigDecimal monto, String concepto) {
        Caja caja = cajaActual();

        if (monto == null || monto.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("El monto debe ser mayor a 0");
        }
        if (!tipo.equals("INGRESO") && !tipo.equals("EGRESO")) {
            throw new BusinessException("Tipo debe ser INGRESO o EGRESO");
        }

        CajaMovimiento mov = new CajaMovimiento();
        mov.setCaja(caja);
        mov.setTipo(tipo);
        mov.setMonto(monto);
        mov.setConcepto(concepto);

        return movimientoRepository.save(mov);
    }
}
