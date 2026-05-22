package com.erp.service;

import com.erp.exception.ResourceNotFoundException;
import com.erp.model.Empresa;
import com.erp.repository.EmpresaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class EmpresaService {

    private final EmpresaRepository empresaRepository;

    public EmpresaService(EmpresaRepository empresaRepository) {
        this.empresaRepository = empresaRepository;
    }

    public List<Empresa> listar() {
        return empresaRepository.findAll();
    }

    public Empresa buscarPorId(UUID id) {
        return empresaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa", id));
    }

    @Transactional
    public Empresa crear(Empresa empresa) {
        return empresaRepository.save(empresa);
    }

    @Transactional
    public Empresa actualizar(UUID id, Empresa datos) {
        Empresa empresa = buscarPorId(id);
        empresa.setNombre(datos.getNombre());
        empresa.setTelefono(datos.getTelefono());
        empresa.setDireccion(datos.getDireccion());
        empresa.setPlan(datos.getPlan());
        return empresaRepository.save(empresa);
    }
}