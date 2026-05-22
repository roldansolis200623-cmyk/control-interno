package com.erp.service;

import com.erp.common.TenantContext;
import com.erp.exception.BusinessException;
import com.erp.exception.ResourceNotFoundException;
import com.erp.model.Categoria;
import com.erp.model.Empresa;
import com.erp.model.Producto;
import com.erp.repository.CategoriaRepository;
import com.erp.repository.EmpresaRepository;
import com.erp.repository.ProductoRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ProductoService {

    private final ProductoRepository  productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final EmpresaRepository   empresaRepository;

    public ProductoService(ProductoRepository productoRepository,
                           CategoriaRepository categoriaRepository,
                           EmpresaRepository empresaRepository) {
        this.productoRepository  = productoRepository;
        this.categoriaRepository = categoriaRepository;
        this.empresaRepository   = empresaRepository;
    }

    public Page<Producto> listar(String busqueda, UUID categoriaId, Pageable pageable) {
        UUID empresaId = TenantContext.get();
        if (busqueda != null && !busqueda.isBlank()) {
            return productoRepository.buscarPorNombre(empresaId, busqueda, pageable);
        }
        if (categoriaId != null) {
            return productoRepository.findByEmpresaIdAndCategoriaIdAndActivo(
                    empresaId, categoriaId, true, pageable);
        }
        return productoRepository.findByEmpresaIdAndActivo(empresaId, true, pageable);
    }

    public Producto buscarPorId(UUID id) {
        UUID empresaId = TenantContext.get();
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto", id));
        if (!producto.getEmpresa().getId().equals(empresaId)) {
            throw new ResourceNotFoundException("Producto", id);
        }
        return producto;
    }

    // Retorna productos con stock igual o menor al mínimo
    public List<Producto> stockBajo() {
        return productoRepository.findStockBajo(TenantContext.get());
    }

    @Transactional
    public Producto crear(Producto producto, UUID categoriaId) {
        UUID empresaId = TenantContext.get();

        // Verifica código de barras duplicado
        if (producto.getCodigoBarras() != null && !producto.getCodigoBarras().isBlank()) {
            if (productoRepository.existsByCodigoBarrasAndEmpresaId(
                    producto.getCodigoBarras(), empresaId)) {
                throw new BusinessException("Ya existe un producto con ese código de barras");
            }
        }

        Empresa empresa = empresaRepository.findById(empresaId)
                .orElseThrow(() -> new ResourceNotFoundException("Empresa", empresaId));
        producto.setEmpresa(empresa);

        // Asigna categoría si se indicó
        if (categoriaId != null) {
            Categoria categoria = categoriaRepository.findById(categoriaId)
                    .orElseThrow(() -> new ResourceNotFoundException("Categoria", categoriaId));
            producto.setCategoria(categoria);
        }

        return productoRepository.save(producto);
    }

    @Transactional
    public Producto actualizar(UUID id, Producto datos, UUID categoriaId) {
        Producto producto = buscarPorId(id);
        producto.setNombre(datos.getNombre());
        producto.setPrecio(datos.getPrecio());
        producto.setCosto(datos.getCosto());
        producto.setStockMinimo(datos.getStockMinimo());
        producto.setDescripcion(datos.getDescripcion());
        producto.setUnidadMedida(datos.getUnidadMedida());
        producto.setActivo(datos.getActivo());

        if (categoriaId != null) {
            Categoria categoria = categoriaRepository.findById(categoriaId)
                    .orElseThrow(() -> new ResourceNotFoundException("Categoria", categoriaId));
            producto.setCategoria(categoria);
        }
        return productoRepository.save(producto);
    }

    @Transactional
    public void desactivar(UUID id) {
        Producto producto = buscarPorId(id);
        producto.setActivo(false);
        productoRepository.save(producto);
    }
}
