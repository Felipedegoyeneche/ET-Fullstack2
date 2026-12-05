package cl.nomadaaustral.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Configuración enriquecida de Swagger/OpenAPI para documentar el propósito de cada recurso
 * y facilitar su consumo por parte de los desarrolladores Frontend en React.
 */
@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI nomadaAustralOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Nómada Austral - API REST de Paquetes Turísticos (v1)")
                        .version("1.0.0")
                        .description("""
                                API RESTful para la operadora turística Nómada Austral.
                                Permite gestionar destinos, paquetes turísticos, clientes, reservas con cálculo automático
                                de montos y control de cupos, además de servicios adicionales por reserva.
                                """)
                        .contact(new Contact()
                                .name("Equipo Backend Nómada Austral")
                                .email("soporte.api@nomadaaustral.cl")))
                .servers(List.of(
                        new Server().url("http://localhost:8081").description("Servidor Local de Desarrollo")
                ));
    }
}