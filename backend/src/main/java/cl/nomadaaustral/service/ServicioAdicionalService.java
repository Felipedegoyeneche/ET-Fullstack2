package cl.nomadaaustral.service;

import cl.nomadaaustral.model.*;
import cl.nomadaaustral.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServicioAdicionalService {

    private final ServicioAdicionalRepository servicioRepo;
    private final ReservaRepository reservaRepo;
    private final ReservaService reservaService;

    public List<ServicioAdicional> listarServiciosPorReserva(Long reservaId) {
        return servicioRepo.findByReservaId(reservaId);
    }

    @Transactional
    public ServicioAdicional agregarServicioAdicional(ServicioAdicional servicio) {
        Reserva reserva = reservaService.obtenerReserva(servicio.getReserva().getId());
        if ("CANCELADA".equalsIgnoreCase(reserva.getEstado())) {
            throw new RuntimeException("No se pueden agregar servicios a una reserva cancelada.");
        }

        servicio.setReserva(reserva);
        ServicioAdicional guardado = servicioRepo.save(servicio);

        // Regla 5: Sumar el costo del servicio adicional al total de la reserva
        reserva.setTotalPagar(reserva.getTotalPagar() + guardado.getCostoExtra());
        reservaRepo.save(reserva);

        return guardado;
    }
}