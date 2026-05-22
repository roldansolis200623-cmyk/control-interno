package com.erp.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Se lanza cuando no se encuentra un recurso en BD.
 *
 * Ejemplo:
 *   throw new ResourceNotFoundException("Producto no encontrado con id: " + id);
 */
@ResponseStatus(HttpStatus.NOT_FOUND)
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }

    // Constructor conveniente: "Producto no encontrado con id: {uuid}"
    public ResourceNotFoundException(String entidad, Object id) {
        super(entidad + " no encontrado con id: " + id);
    }
}
