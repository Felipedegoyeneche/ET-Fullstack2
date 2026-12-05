package cl.nomadaaustral.controller;

import cl.nomadaaustral.model.PaqueteTuristico;
import cl.nomadaaustral.service.PaqueteTuristicoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controlador REST para la administración del catálogo de paquetes turísticos.
 */
@RestController
@RequestMapping("/api/v1/paquetes")
@RequiredArgsConstructor
@Tag(name = "2. Paquetes Turísticos", description = "Catálogo de paquetes turísticos con tarifas y cupos")
public class PaqueteTuristicoController {

    private final PaqueteTuristicoService paqueteService;

    @Operation(summary = "Listar todos los paquetes turísticos", description = "Devuelve todos los paquetes disponibles en la agencia.")
    @ApiResponse(responseCode = "200", description = "Catálogo de paquetes obtenido")
    @GetMapping
    public ResponseEntity<List<PaqueteTuristico>> listarPaquetes() {
        return ResponseEntity.ok(paqueteService.listarPaquetes());
    }

    @Operation(summary = "Obtener paquete turístico por ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Paquete encontrado"),
            @ApiResponse(responseCode = "400", description = "Paquete no encontrado")
    })
    @GetMapping("/{id}")
    public ResponseEntity<PaqueteTuristico> obtenerPaquete(
            @Parameter(description = "ID del paquete turístico", example = "1") @PathVariable Long id) {
        return ResponseEntity.ok(paqueteService.obtenerPaquete(id));
    }

    @Operation(summary = "Filtrar paquetes por destino", description = "Devuelve los paquetes asociados a un ID de destino específico.")
    @ApiResponse(responseCode = "200", description = "Paquetes filtrados obtenidos")
    @GetMapping("/destino/{destinoId}")
    public ResponseEntity<List<PaqueteTuristico>> listarPaquetesPorDestino(
            @Parameter(description = "ID del destino para filtrar", example = "1") @PathVariable Long destinoId) {
        return ResponseEntity.ok(paqueteService.listarPaquetesPorDestino(destinoId));
    }

    @Operation(summary = "Crear un nuevo paquete turístico", description = "Registra un paquete vinculándolo a un destino existente.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Paquete creado exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos o destino asociado inexistente")
    })
    @PostMapping
    public ResponseEntity<PaqueteTuristico> crearPaquete(@Valid @RequestBody PaqueteTuristico paquete) {
        return ResponseEntity.status(HttpStatus.CREATED).body(paqueteService.guardarPaquete(paquete));
    }

    @Operation(summary = "Actualizar un paquete turístico", description = "Permite modificar tarifa, duración, cupos o destino del paquete.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Paquete actualizado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos o recurso no encontrado")
    })
    @PutMapping("/{id}")
    public ResponseEntity<PaqueteTuristico> actualizarPaquete(
            @Parameter(description = "ID del paquete a editar", example = "1") @PathVariable Long id,
            @Valid @RequestBody PaqueteTuristico paquete) {
        return ResponseEntity.ok(paqueteService.actualizarPaquete(id, paquete));
    }

    @Operation(summary = "Eliminar un paquete turístico")
    @ApiResponse(responseCode = "204", description = "Paquete eliminado")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarPaquete(
            @Parameter(description = "ID del paquete a eliminar", example = "1") @PathVariable Long id) {
        paqueteService.eliminarPaquete(id);
        return ResponseEntity.noContent().build();
    }
}