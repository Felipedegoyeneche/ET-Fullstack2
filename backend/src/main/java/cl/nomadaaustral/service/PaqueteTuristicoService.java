package cl.nomadaaustral.service;

import cl.nomadaaustral.model.*;
import cl.nomadaaustral.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaqueteTuristicoService {

    private final PaqueteTuristicoRepository paqueteRepo;
    private final DestinoService destinoService;
    
    public List<PaqueteTuristico> listarPaquetes() { return paqueteRepo.findAll(); }
    public List<PaqueteTuristico> listarPaquetesPorDestino(Long destinoId) { return paqueteRepo.findByDestinoId(destinoId); }
    public PaqueteTuristico obtenerPaquete(Long id) {
        return paqueteRepo.findById(id).orElseThrow(() -> new RuntimeException("Paquete turístico no encontrado con ID: " + id));
    }
    public PaqueteTuristico guardarPaquete(PaqueteTuristico paquete) {
        Destino destino = destinoService.obtenerDestino(paquete.getDestino().getId());
        paquete.setDestino(destino);
        return paqueteRepo.save(paquete);
    }
    public PaqueteTuristico actualizarPaquete(Long id, PaqueteTuristico datos) {
        PaqueteTuristico existente = obtenerPaquete(id);
        Destino destino = destinoService.obtenerDestino(datos.getDestino().getId());
        existente.setTitulo(datos.getTitulo());
        existente.setDias(datos.getDias());
        existente.setPrecioPorPersona(datos.getPrecioPorPersona());
        existente.setCuposDisponibles(datos.getCuposDisponibles());
        existente.setDestino(destino);
        return paqueteRepo.save(existente);
    }
    public void eliminarPaquete(Long id) { paqueteRepo.deleteById(id); }

}