package com.erp.common;

import java.time.LocalDateTime;

public class ApiResponse<T> {

    private boolean success;
    private String message;
    private T data;
    private LocalDateTime timestamp;

    private ApiResponse(boolean success, String message, T data) {
        this.success   = success;
        this.message   = message;
        this.data      = data;
        this.timestamp = LocalDateTime.now();
    }

    // ── Factories ─────────────────────────────────────────────────────────
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, "OK", data);
    }

    public static <T> ApiResponse<T> ok(String message, T data) {
        return new ApiResponse<>(true, message, data);
    }

    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<>(false, message, null);
    }

    // ── Getters — requeridos por Jackson para serializar a JSON ───────────
    public boolean isSuccess()           { return success; }
    public String getMessage()           { return message; }
    public T getData()                   { return data; }
    public LocalDateTime getTimestamp()  { return timestamp; }
}