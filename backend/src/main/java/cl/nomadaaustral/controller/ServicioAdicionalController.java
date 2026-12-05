package cl.nomadaaustral.controller;

import cl.nomadaaustral.model.ServicioAdicional;
import cl.nomadaaustral.service.ServicioAdicionalService;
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
 * Controlador REST para gestionar servicios extra asociados a una reserva.
 */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "5. Servicios Adicionales", description = "Extras asociados a una reserva (traslados, seguros, equipamiento)")
public class ServicioAdicionalController {

    private final ServicioAdicionalService servicioAdicionalService;

    @Operation(
            summary = "Listar servicios adicionales de una reserva",
            description = "Obtiene todos los extras contratados para una reserva específica."
    )
    @ApiResponse(responseCode = "200", description = "Lista de servicios adicionales obtenida")
    @GetMapping("/reservas/{reservaId}/servicios")
    public ResponseEntity<List<ServicioAdicional>> listarServiciosPorReserva(
            @Parameter(description = "ID de la reserva", example = "1") @PathVariable Long reservaId) {
        return ResponseEntity.ok(servicioAdicionalService.listarServiciosPorReserva(reservaId));
    }

    @Operation(
            summary = "Agregar servicio adicional a una reserva",
            description = "Vincula un servicio extra a una reserva activa y suma su costoExtra al totalPagar de la reserva."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Servicio agregado y total de reserva actualizado"),
            @ApiResponse(responseCode = "400", description = "No se pueden agregar extras a reservas canceladas o datos inválidos")
    })
    @PostMapping("/servicios-adicionales")
    public ResponseEntity<ServicioAdicional> agregarServicio(@Valid @RequestBody ServicioAdicional servicio) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicioAdicionalService.agregarServicioAdicional(servicio));
    }
}