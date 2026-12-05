package cl.nomadaaustral.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Entity
@Table(name = "servicios_adicionales")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Extras agregados a una reserva (ej. seguro médico, traslado aeropuerto, equipo trekking)")
public class ServicioAdicional {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del servicio adicional", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "El nombre del servicio es obligatorio")
    @Schema(description = "Nombre del servicio extra", example = "Seguro de Viaje Internacional")
    private String nombreServicio;

    @NotNull(message = "El costo extra es obligatorio")
    @Min(value = 500, message = "El costo mínimo es 500")
    @Schema(description = "Costo adicional que se sumará al total de la reserva", example = "25000.0")
    private Double costoExtra;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "reserva_id", nullable = false)
    @NotNull(message = "Debe asociar una reserva existente")
    @Schema(description = "Reserva a la cual se vincula este servicio")
    private Reserva reserva;
}