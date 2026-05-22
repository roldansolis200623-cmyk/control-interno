package com.erp.service;

import com.erp.common.TenantContext;
import com.erp.exception.BusinessException;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.Cliente;
import com.erp.model.Empresa;
import com.erp.repository.ClienteRepository;
import com.erp.repository.EmpresaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class ClienteService {

    private final ClienteRepository  clienteRepository;
    private final EmpresaRepository  empresaRepository;

    public ClienteService(ClienteRepository clienteRepository,
                          EmpresaRepository empresaRepository) {
        this.clienteRepository = clienteRepository;
        this.empresaRepository = empresaRepository;
    }

    // Lista clientes — si hay búsqueda filtra por nombre
    public Page<Cliente> listar(String busqueda, Pageable pageable) {
        UUID empresaId = TenantContext.get();
        if (busqueda != null && !busqueda.isBlank()) {
            return clienteRepository.buscarPorNombre(empresaId, busqueda, pageable);
        }
        return clienteRepository.findByEmpresaId(empresaId, pageable);
    }

    public Cliente buscarPorId(UUID id) {
        UUID empresaId = TenantContext.get();
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", id));
        if (!cliente.getEmpresa().getId().equals(empresaId)) {
            throw new ResourceNotFoundException("Cliente", id);
        }
        return cliente;
    }

    @Transactional
    public Cliente crear(Cliente cliente) {
        UUID empresaId = TenantContext.get();

        // Verifica DNI duplicado si se ingresó
        if (cliente.getDni() != null && !cliente.getDni().isBlank()) {
            if (clienteRepository.existsByDniAndEmpresaId(cliente.getDni(), empresaId)) {
                throw new BusinessException("Ya existe un cliente con ese DNI");
            }
        }

        Empresa empresa = empresaRepository.findById(empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa", empresaId));

        cliente.setEmpresa(empresa);
        return clienteRepository.save(cliente);
    }

    @Transactional
    public Cliente actualizar(UUID id, Cliente datos) {
        Cliente cliente = buscarPorId(id);
        cliente.setNombre(datos.getNombre());
        cliente.setTelefono(datos.getTelefono());
        cliente.setDireccion(datos.getDireccion());
        cliente.setEmail(datos.getEmail());
        cliente.setTipoCliente(datos.getTipoCliente());
        return clienteRepository.save(cliente);
    }

    @Transactional
    public void eliminar(UUID id) {
        Cliente cliente = buscarPorId(id);
        clienteRepository.delete(cliente);
    }
}
