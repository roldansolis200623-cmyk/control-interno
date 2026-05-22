package com.erp.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Excepción de dominio para errores de negocio.
 *
 * Ejemplos de uso:
 *   throw new BusinessException("Stock insuficiente para el producto");
 *   throw new BusinessException("La caja ya está abierta");
 */
@ResponseStatus(HttpStatus.BAD_REQUEST)
public class BusinessException extends RuntimeException {

    public BusinessException(String message) {
        super(message);
    }
}
