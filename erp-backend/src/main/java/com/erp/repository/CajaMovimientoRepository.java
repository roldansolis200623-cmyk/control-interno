package com.erp.repository;

import com.erp.model.CajaMovimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CajaMovimientoRepository extends JpaRepository<CajaMovimiento, UUID> {

    List<CajaMovimiento> findByCajaIdOrderByFechaMovimientoDesc(UUID cajaId);
}
