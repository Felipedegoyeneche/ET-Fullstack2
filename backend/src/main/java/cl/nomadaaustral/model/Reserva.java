package cl.nomadaaustral.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Entity
@Table(name = "reservas")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Reserva de un paquete turístico realizada por un cliente")
public class Reserva {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único de la reserva", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "La fecha de viaje es obligatoria (YYYY-MM-DD)")
    @Schema(description = "Fecha programada de inicio del viaje", example = "2026-12-15")
    private String fechaViaje;

    @NotNull(message = "La cantidad de pasajeros es obligatoria")
    @Min(value = 1, message = "Debe reservar al menos para 1 pasajero")
    @Schema(description = "Número de pasajeros incluidos en la reserva", example = "2")
    private Integer cantidadPasajeros;

    @Schema(description = "Monto total calculado automáticamente (pasajeros * precio + servicios)", example = "900000.0", accessMode = Schema.AccessMode.READ_ONLY)
    private Double totalPagar;

    @Schema(description = "Estado actual de la reserva: CONFIRMADA o CANCELADA", example = "CONFIRMADA")
    private String estado;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cliente_id", nullable = false)
    @NotNull(message = "Debe especificar el cliente")
    @Schema(description = "Cliente titular de la reserva")
    private Cliente cliente;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "paquete_id", nullable = false)
    @NotNull(message = "Debe especificar el paquete turístico")
    @Schema(description = "Paquete turístico reservado")
    private PaqueteTuristico paqueteTuristico;
}