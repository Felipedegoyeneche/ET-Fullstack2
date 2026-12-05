package cl.nomadaaustral.service;

import cl.nomadaaustral.model.*;
import cl.nomadaaustral.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DestinoService {

    private final DestinoRepository destinoRepo;
    
    public List<Destino> listarDestinos() { return destinoRepo.findAll(); }
    
    public Destino obtenerDestino(Long id) {
        return destinoRepo.findById(id).orElseThrow(() -> new RuntimeException("Destino no encontrado con ID: " + id));
    }
    public Destino guardarDestino(Destino destino) { return destinoRepo.save(destino); }
    public Destino actualizarDestino(Long id, Destino datos) {
        Destino existente = obtenerDestino(id);
        existente.setCiudad(datos.getCiudad());
        existente.setPais(datos.getPais());
        existente.setDescripcion(datos.getDescripcion());
        existente.setImagenUrl(datos.getImagenUrl());
        return destinoRepo.save(existente);
    }
    public void eliminarDestino(Long id) { destinoRepo.deleteById(id); }

}