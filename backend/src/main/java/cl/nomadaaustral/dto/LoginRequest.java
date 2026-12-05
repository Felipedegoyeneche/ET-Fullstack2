package cl.nomadaaustral.dto;

import jakarta.validation.constraints.NotBlank;

/** Credenciales que envía el formulario de login de React. */
public record LoginRequest(
        @NotBlank(message = "El usuario es obligatorio") String username,
        @NotBlank(message = "La contraseña es obligatoria") String password) {
}
