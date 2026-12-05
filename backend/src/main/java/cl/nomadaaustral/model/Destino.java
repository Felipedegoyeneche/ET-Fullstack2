package cl.nomadaaustral.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "destinos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Representa un destino geográfico ofrecido por la agencia")
public class Destino {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del destino", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "El nombre de la ciudad es obligatorio")
    @Schema(description = "Ciudad o localidad del destino", example = "Puerto Natales")
    private String ciudad;

    @NotBlank(message = "El país es obligatorio")
    @Schema(description = "País al que pertenece el destino", example = "Chile")
    private String pais;

    @NotBlank(message = "La descripción es obligatoria")
    @Schema(description = "Breve descripción turística del lugar", example = "Puerta de entrada al Parque Nacional Torres del Paine.")
    private String descripcion;

    @Schema(description = "URL de imagen referencial para mostrar en tarjetas de React", example = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23")
    private String imagenUrl;
}