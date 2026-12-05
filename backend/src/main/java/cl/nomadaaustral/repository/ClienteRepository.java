package cl.nomadaaustral.repository;

import cl.nomadaaustral.model.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {}