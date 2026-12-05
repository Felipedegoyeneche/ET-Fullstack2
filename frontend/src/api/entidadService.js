import apiClient from './axiosConfig';

// Fábrica de servicios CRUD: todas las llamadas usan la instancia centralizada apiClient.
export const crearServicioCrud = (recurso) => ({
  listar: async () => {
    const { data } = await apiClient.get(`/${recurso}`);
    return data;
  },
  obtenerPorId: async (id) => {
    const { data } = await apiClient.get(`/${recurso}/${id}`);
    return data;
  },
  crear: async (payload) => {
    const { data } = await apiClient.post(`/${recurso}`, payload);
    return data;
  },
  actualizar: async (id, payload) => {
    const { data } = await apiClient.put(`/${recurso}/${id}`, payload);
    return data;
  },
  eliminar: async (id) => {
    await apiClient.delete(`/${recurso}/${id}`);
  },
});

// CU-01: Gestión de Destinos
export const destinoService = crearServicioCrud('destinos');

// CU-02: Registro de Pasajeros
export const clienteService = crearServicioCrud('clientes');

// CU-03: Paquetes Turísticos (relación @ManyToOne con Destino)
export const paqueteService = crearServicioCrud('paquetes');

// CU-04: Reservas y Cupos (regla de negocio transaccional)
export const reservaService = {
  ...crearServicioCrud('reservas'),
  cancelar: async (id) => {
    const { data } = await apiClient.patch(`/reservas/${id}/cancelar`);
    return data;
  },
};
