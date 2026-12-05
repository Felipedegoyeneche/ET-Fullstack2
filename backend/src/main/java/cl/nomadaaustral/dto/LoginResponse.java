package cl.nomadaaustral.dto;

/** Respuesta del login: el token JWT y los datos que React necesita para mostrar la sesión. */
public record LoginResponse(String token, String username, String rol) {
}
