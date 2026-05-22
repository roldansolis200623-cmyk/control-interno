package com.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "clientes")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Empresa empresa;

    @Column(nullable = false)
    private String nombre;

    private String dni;
    private String ruc;
    private String email;
    private String telefono;
    private String direccion;

    // ── Campo requerido por ClienteService.actualizar() ───────────────────
    @Column(name = "tipo_cliente", length = 50)
    private String tipoCliente;

    @Column(name = "fecha_creacion")
    private LocalDateTime fechaCreacion;

    @PrePersist
    public void prePersist() {
        if (fechaCreacion == null) fechaCreacion = LocalDateTime.now();
    }

    public Cliente() {}

    public UUID getId()                                          { return id; }
    public void setId(UUID id)                                   { this.id = id; }
    public Empresa getEmpresa()                                  { return empresa; }
    public void setEmpresa(Empresa empresa)                      { this.empresa = empresa; }
    public String getNombre()                                    { return nombre; }
    public void setNombre(String nombre)                         { this.nombre = nombre; }
    public String getDni()                                       { return dni; }
    public void setDni(String dni)                               { this.dni = dni; }
    public String getRuc()                                       { return ruc; }
    public void setRuc(String ruc)                               { this.ruc = ruc; }
    public String getEmail()                                     { return email; }
    public void setEmail(String email)                           { this.email = email; }
    public String getTelefono()                                  { return telefono; }
    public void setTelefono(String telefono)                     { this.telefono = telefono; }
    public String getDireccion()                                 { return direccion; }
    public void setDireccion(String direccion)                   { this.direccion = direccion; }
    public String getTipoCliente()                               { return tipoCliente; }
    public void setTipoCliente(String tipoCliente)               { this.tipoCliente = tipoCliente; }
    public LocalDateTime getFechaCreacion()                      { return fechaCreacion; }
    public void setFechaCreacion(LocalDateTime fechaCreacion)    { this.fechaCreacion = fechaCreacion; }
}