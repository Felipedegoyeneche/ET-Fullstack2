package cl.nomadaaustral.config;

import cl.nomadaaustral.model.*;
import cl.nomadaaustral.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Carga datos de ejemplo al iniciar la aplicación si la base de datos SQLite está vacía.
 */
@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final DestinoRepository destinoRepo;
    private final PaqueteTuristicoRepository paqueteRepo;
    private final ClienteRepository clienteRepo;
    private final ReservaRepository reservaRepo;
    private final ServicioAdicionalRepository servicioRepo;
    private final UsuarioRepository usuarioRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Usuarios de prueba (contraseñas cifradas con BCrypt). Ver README para las credenciales.
        if (usuarioRepo.count() == 0) {
            usuarioRepo.save(Usuario.builder().username("admin")
                    .password(passwordEncoder.encode("Admin123!")).rol(Rol.ADMIN).build());
            usuarioRepo.save(Usuario.builder().username("cliente")
                    .password(passwordEncoder.encode("Cliente123!")).rol(Rol.CLIENTE).build());
        }

        if (destinoRepo.count() == 0) {
            Destino d1 = destinoRepo.save(Destino.builder()
                    .ciudad("Puerto Natales").pais("Chile")
                    .descripcion("Puerta de entrada a la Patagonia chilena y Torres del Paine.")
                    .imagenUrl("https://images.unsplash.com/photo-1518709268805-4e9042af9f23").build());

            Destino d2 = destinoRepo.save(Destino.builder()
                    .ciudad("San Pedro de Atacama").pais("Chile")
                    .descripcion("El desierto más árido del mundo, géiseres y salares milenarios.")
                    .imagenUrl("https://images.unsplash.com/photo-1509316785289-025f5b846b35").build());

            PaqueteTuristico p1 = paqueteRepo.save(PaqueteTuristico.builder()
                    .titulo("Circuito W Torres del Paine All Inclusive")
                    .dias(5).precioPorPersona(520000.0).cuposDisponibles(10).destino(d1).build());

            PaqueteTuristico p2 = paqueteRepo.save(PaqueteTuristico.builder()
                    .titulo("Travesía Astronómica y Valle de la Luna")
                    .dias(4).precioPorPersona(380000.0).cuposDisponibles(15).destino(d2).build());

            Cliente c1 = clienteRepo.save(Cliente.builder()
                    .nombreCompleto("Matías Rojas").email("matias.rojas@email.cl")
                    .telefono("+56911223344").documentoIdentidad("19.234.567-7").build());

            Cliente c2 = clienteRepo.save(Cliente.builder()
                    .nombreCompleto("Valentina Soto").email("vale.soto@email.cl")
                    .telefono("+56955667788").documentoIdentidad("20.111.222-2").build());

            Reserva r1 = reservaRepo.save(Reserva.builder()
                    .fechaViaje("2026-12-20").cantidadPasajeros(2)
                    .totalPagar(1065000.0).estado("CONFIRMADA")
                    .cliente(c1).paqueteTuristico(p1).build());

            servicioRepo.save(ServicioAdicional.builder()
                    .nombreServicio("Traslado Privado Aeropuerto - Hotel")
                    .costoExtra(25000.0).reserva(r1).build());
        }
    }
}