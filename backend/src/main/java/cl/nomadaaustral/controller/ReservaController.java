package cl.nomadaaustral.controller;

import cl.nomadaaustral.model.Reserva;
import cl.nomadaaustral.service.ReservaService;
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
 * Controlador REST para el proceso transaccional de reservas de paquetes turísticos.
 */
@RestController
@RequestMapping("/api/v1/reservas")
@RequiredArgsConstructor
@Tag(name = "4. Reservas", description = "Proceso de reserva de paquetes con validación y descuento de cupos")
public class ReservaController {

    private final ReservaService reservaService;

    @Operation(summary = "Listar todas las reservas", description = "Devuelve el historial completo de reservas emitidas.")
    @ApiResponse(responseCode = "200", description = "Historial de reservas obtenido")
    @GetMapping
    public ResponseEntity<List<Reserva>> listarReservas() {
        return ResponseEntity.ok(reservaService.listarReservas());
    }

    @Operation(summary = "Obtener reserva por ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Reserva encontrada"),
            @ApiResponse(responseCode = "400", description = "Reserva no encontrada")
    })
    @GetMapping("/{id}")
    public ResponseEntity<Reserva> obtenerReserva(
            @Parameter(description = "ID único de la reserva", example = "1") @PathVariable Long id) {
        return ResponseEntity.ok(reservaService.obtenerReserva(id));
    }

    @Operation(
            summary = "Crear una reserva",
            description = "Valida cupos disponibles en el paquete, descuenta la cantidad de pasajeros, calcula totalPagar automáticamente y establece el estado en CONFIRMADA."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Reserva confirmada exitosamente"),
            @ApiResponse(responseCode = "400", description = "Cupos insuficientes, cliente/paquete inexistente o datos inválidos")
    })
    @PostMapping
    public ResponseEntity<Reserva> crearReserva(@Valid @RequestBody Reserva reserva) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reservaService.crearReserva(reserva));
    }

    @Operation(
            summary = "Cancelar una reserva",
            description = "Cambia el estado de la reserva a CANCELADA y devuelve automáticamente los cupos al paquete turístico."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Reserva cancelada y cupos liberados"),
            @ApiResponse(responseCode = "400", description = "La reserva ya estaba cancelada o no existe")
    })
    @PatchMapping("/{id}/cancelar")
    public ResponseEntity<Reserva> cancelarReserva(
            @Parameter(description = "ID de la reserva a cancelar", example = "1") @PathVariable Long id) {
        return ResponseEntity.ok(reservaService.cancelarReserva(id));
    }
}