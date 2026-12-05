package cl.nomadaaustral.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Entity
@Table(name = "paquetes_turisticos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Paquete turístico asociado a un destino con precio y cupos disponibles")
public class PaqueteTuristico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del paquete", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "El título del paquete es obligatorio")
    @Schema(description = "Nombre comercial del paquete turístico", example = "Aventura W en Torres del Paine")
    private String titulo;

    @NotNull(message = "La duración en días es obligatoria")
    @Min(value = 1, message = "El paquete debe durar al menos 1 día")
    @Schema(description = "Cantidad de días de duración", example = "5")
    private Integer dias;

    @NotNull(message = "El precio por persona es obligatorio")
    @Min(value = 1000, message = "El precio mínimo es 1000")
    @Schema(description = "Valor en pesos por cada pasajero", example = "450000.0")
    private Double precioPorPersona;

    @NotNull(message = "Los cupos disponibles son obligatorios")
    @Min(value = 0, message = "Los cupos no pueden ser negativos")
    @Schema(description = "Cantidad de cupos disponibles actualmente", example = "12")
    private Integer cuposDisponibles;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "destino_id", nullable = false)
    @NotNull(message = "Debe asociar un destino válido")
    @Schema(description = "Destino turístico al que pertenece este paquete")
    private Destino destino;
}