package cl.nomadaaustral.repository;

import cl.nomadaaustral.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PaqueteTuristicoRepository extends JpaRepository<PaqueteTuristico, Long> {
    List<PaqueteTuristico> findByDestinoId(Long destinoId);
}