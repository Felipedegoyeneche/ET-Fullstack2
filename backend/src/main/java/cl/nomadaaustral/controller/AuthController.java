package cl.nomadaaustral.controller;

import cl.nomadaaustral.dto.LoginRequest;
import cl.nomadaaustral.dto.LoginResponse;
import cl.nomadaaustral.security.JwtService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Endpoints de autenticación: login (público) y consulta de la sesión actual.
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "0. Autenticación", description = "Inicio de sesión con JWT")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Operation(summary = "Iniciar sesión", description = "Valida usuario y contraseña (BCrypt) y devuelve un token JWT.")
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        // Lanza BadCredentialsException (401) si el usuario o la contraseña no coinciden
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password()));

        String rol = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        String token = jwtService.generarToken(auth.getName(), rol);
        return ResponseEntity.ok(new LoginResponse(token, auth.getName(), rol));
    }

    @Operation(summary = "Usuario actual", description = "Devuelve el usuario y rol del token enviado.")
    @GetMapping("/me")
    public ResponseEntity<Map<String, String>> me(Authentication auth) {
        String rol = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        return ResponseEntity.ok(Map.of("username", auth.getName(), "rol", rol));
    }
}
