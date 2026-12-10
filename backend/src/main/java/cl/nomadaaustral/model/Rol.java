package cl.nomadaaustral.model;

/**
 * Perfiles de acceso del sistema.
 * ADMIN: gestiona destinos, pasajeros, paquetes y reservas (CRUD completo).
 * CLIENTE: consulta el catálogo y crea/cancela reservas.
 */
public enum Rol {
    ADMIN,
    CLIENTE
}
