package com.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "usuarios")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Usuario implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Empresa empresa;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false, length = 150)
    private String email;

    @JsonIgnore
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(nullable = false, length = 30)
    private String rol = "CAJERO";

    @Column(nullable = false)
    private Boolean activo = true;

    @Column(name = "fecha_creacion", nullable = false, updatable = false)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    public Usuario() {}

    public UUID getId()                          { return id; }
    public void setId(UUID id)                   { this.id = id; }
    public Empresa getEmpresa()                  { return empresa; }
    public void setEmpresa(Empresa empresa)      { this.empresa = empresa; }
    public String getNombre()                    { return nombre; }
    public void setNombre(String nombre)         { this.nombre = nombre; }
    public String getEmail()                     { return email; }
    public void setEmail(String email)           { this.email = email; }
    public String getPasswordHash()              { return passwordHash; }
    public void setPasswordHash(String hash)     { this.passwordHash = hash; }
    public String getRol()                       { return rol; }
    public void setRol(String rol)               { this.rol = rol; }
    public Boolean getActivo()                   { return activo; }
    public void setActivo(Boolean activo)        { this.activo = activo; }
    public LocalDateTime getFechaCreacion()      { return fechaCreacion; }

    // ── UserDetails (todos @JsonIgnore para no exponer en la API) ─────────
    @JsonIgnore
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + rol));
    }

    @JsonIgnore
    @Override public String getPassword()              { return passwordHash; }
    @Override public String getUsername()              { return email; }
    @JsonIgnore
    @Override public boolean isAccountNonExpired()     { return true; }
    @JsonIgnore
    @Override public boolean isAccountNonLocked()      { return true; }
    @JsonIgnore
    @Override public boolean isCredentialsNonExpired() { return true; }
    @JsonIgnore
    @Override public boolean isEnabled()               { return activo; }
}