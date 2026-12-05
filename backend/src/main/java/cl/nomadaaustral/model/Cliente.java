package cl.nomadaaustral.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "clientes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Cliente que contrata paquetes turísticos")
public class Cliente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID único del cliente", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @NotBlank(message = "El nombre completo es obligatorio")
    @Schema(description = "Nombre y apellido del cliente", example = "Camila Valdés")
    private String nombreCompleto;

    @NotBlank(message = "El email es obligatorio")
    @Email(message = "Formato de correo electrónico inválido")
    @Schema(description = "Correo electrónico de contacto", example = "camila.valdes@correo.cl")
    private String email;

    @NotBlank(message = "El teléfono es obligatorio")
    @Schema(description = "Número telefónico", example = "+56987654321")
    private String telefono;

    @NotBlank(message = "El documento de identidad es obligatorio")
    @Schema(description = "RUT o Pasaporte del cliente", example = "18.456.789-2")
    private String documentoIdentidad;
}