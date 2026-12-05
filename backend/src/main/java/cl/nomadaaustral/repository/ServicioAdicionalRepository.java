package cl.nomadaaustral.repository;

import cl.nomadaaustral.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServicioAdicionalRepository extends JpaRepository<ServicioAdicional, Long> {
    List<ServicioAdicional> findByReservaId(Long reservaId);
}