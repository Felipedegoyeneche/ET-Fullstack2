package cl.nomadaaustral.service;

import cl.nomadaaustral.model.*;
import cl.nomadaaustral.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservaService {

    private final ReservaRepository reservaRepo;
    private final PaqueteTuristicoRepository paqueteRepo;

    private final ClienteService clienteService;
    private final PaqueteTuristicoService paqueteService;

    public List<Reserva> listarReservas() { return reservaRepo.findAll(); }
    public Reserva obtenerReserva(Long id) {
        return reservaRepo.findById(id).orElseThrow(() -> new RuntimeException("Reserva no encontrada con ID: " + id));
    }

    @Transactional
    public Reserva crearReserva(Reserva reserva) {
        Cliente cliente = clienteService.obtenerCliente(reserva.getCliente().getId());
        PaqueteTuristico paquete = paqueteService.obtenerPaquete(reserva.getPaqueteTuristico().getId());

        // Regla 1: Verificar disponibilidad de cupos
        if (paquete.getCuposDisponibles() < reserva.getCantidadPasajeros()) {
            throw new RuntimeException("Cupos insuficientes. Disponibles: " + paquete.getCuposDisponibles());
        }

        // Regla 2: Descontar cupos del paquete
        paquete.setCuposDisponibles(paquete.getCuposDisponibles() - reserva.getCantidadPasajeros());
        paqueteRepo.save(paquete);

        // Regla 3: Calcular total a pagar y fijar estado inicial
        reserva.setCliente(cliente);
        reserva.setPaqueteTuristico(paquete);
        reserva.setTotalPagar(paquete.getPrecioPorPersona() * reserva.getCantidadPasajeros());
        reserva.setEstado("CONFIRMADA");

        return reservaRepo.save(reserva);
    }

    @Transactional
    public Reserva cancelarReserva(Long id) {
        Reserva reserva = obtenerReserva(id);
        if ("CANCELADA".equalsIgnoreCase(reserva.getEstado())) {
            throw new RuntimeException("La reserva ya se encuentra cancelada.");
        }

        // Regla 4: Devolver los cupos al paquete al cancelar
        PaqueteTuristico paquete = reserva.getPaqueteTuristico();
        paquete.setCuposDisponibles(paquete.getCuposDisponibles() + reserva.getCantidadPasajeros());
        paqueteRepo.save(paquete);

        reserva.setEstado("CANCELADA");
        return reservaRepo.save(reserva);
    }
}