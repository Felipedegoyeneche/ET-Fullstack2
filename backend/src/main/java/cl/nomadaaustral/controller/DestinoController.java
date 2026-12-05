package cl.nomadaaustral.controller;

import cl.nomadaaustral.model.Destino;
import cl.nomadaaustral.service.DestinoService;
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
 * Controlador REST para la gestión de destinos geográficos de Nómada Austral.
 */
@RestController
@RequestMapping("/api/v1/destinos")
@RequiredArgsConstructor
@Tag(name = "1. Destinos", description = "Gestión de ciudades y destinos turísticos")
public class DestinoController {

    private final DestinoService destinoService;

    @Operation(summary = "Listar todos los destinos", description = "Obtiene el catálogo completo de destinos registrados.")
    @ApiResponse(responseCode = "200", description = "Lista de destinos obtenida exitosamente")
    @GetMapping
    public ResponseEntity<List<Destino>> listarDestinos() {
        return ResponseEntity.ok(destinoService.listarDestinos());
    }

    @Operation(summary = "Obtener destino por ID", description = "Busca un destino específico mediante su identificador único.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Destino encontrado"),
            @ApiResponse(responseCode = "400", description = "Destino no encontrado con el ID proporcionado")
    })
    @GetMapping("/{id}")
    public ResponseEntity<Destino> obtenerDestino(
            @Parameter(description = "ID único del destino", example = "1") @PathVariable Long id) {
        return ResponseEntity.ok(destinoService.obtenerDestino(id));
    }

    @Operation(summary = "Crear un nuevo destino", description = "Registra una nueva ciudad o localidad turística.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Destino creado exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos de entrada inválidos")
    })
    @PostMapping
    public ResponseEntity<Destino> crearDestino(@Valid @RequestBody Destino destino) {
        return ResponseEntity.status(HttpStatus.CREATED).body(destinoService.guardarDestino(destino));
    }

    @Operation(summary = "Actualizar un destino existente", description = "Modifica los datos de un destino ya registrado.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Destino actualizado correctamente"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos o destino no encontrado")
    })
    @PutMapping("/{id}")
    public ResponseEntity<Destino> actualizarDestino(
            @Parameter(description = "ID del destino a actualizar", example = "1") @PathVariable Long id,
            @Valid @RequestBody Destino destino) {
        return ResponseEntity.ok(destinoService.actualizarDestino(id, destino));
    }

    @Operation(summary = "Eliminar un destino", description = "Elimina permanentemente un destino por su ID.")
    @ApiResponse(responseCode = "204", description = "Destino eliminado exitosamente")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarDestino(
            @Parameter(description = "ID del destino a eliminar", example = "1") @PathVariable Long id) {
        destinoService.eliminarDestino(id);
        return ResponseEntity.noContent().build();
    }
}