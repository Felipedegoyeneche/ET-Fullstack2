import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { destinoService, paqueteService } from '../api/entidadService';
import DestinosPage from '../pages/DestinosPage';
import { renderConRouter } from './utils/renderConRouter';

vi.mock('../api/entidadService', () => ({
  destinoService: { listar: vi.fn(), obtenerPorId: vi.fn(), crear: vi.fn(), actualizar: vi.fn(), eliminar: vi.fn() },
  paqueteService: { listar: vi.fn() },
}));

const NATALES = { id: 1, ciudad: 'Puerto Natales', pais: 'Chile', descripcion: 'Puerta de la Patagonia', imagenUrl: null };
const renderDestinos = (ruta) => renderConRouter(DestinosPage, { base: '/destinos', ruta });

const llenar = async (user, { ciudad, pais, descripcion }) => {
  await user.type(screen.getByLabelText('Ciudad'), ciudad);
  await user.type(screen.getByLabelText('País'), pais);
  await user.type(screen.getByLabelText('Descripción'), descripcion);
};

describe('CU-01 DestinosPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    destinoService.listar.mockResolvedValue([]);
    paqueteService.listar.mockResolvedValue([]);
  });

  it('renderiza los destinos obtenidos del backend (GET)', async () => {
    destinoService.listar.mockResolvedValueOnce([NATALES]);
    renderDestinos();
    expect(await screen.findByText('Puerto Natales')).toBeInTheDocument();
    expect(screen.getByText('Puerta de la Patagonia')).toBeInTheDocument();
  });

  it('crea un destino válido (POST) con los datos normalizados y recarga la tabla', async () => {
    const user = userEvent.setup();
    destinoService.listar.mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: 2, ciudad: 'Pucón', pais: 'Chile', descripcion: 'Volcán Villarrica' }]);
    destinoService.crear.mockResolvedValueOnce({ id: 2 });

    renderDestinos();
    await llenar(user, { ciudad: '  Pucón ', pais: 'Chile', descripcion: 'Volcán Villarrica' });
    await user.click(screen.getByRole('button', { name: 'Guardar Destino' }));

    await waitFor(() =>
      expect(destinoService.crear).toHaveBeenCalledWith({ ciudad: 'Pucón', pais: 'Chile', descripcion: 'Volcán Villarrica', imagenUrl: null })
    );
    expect(await screen.findByText('Pucón')).toBeInTheDocument();
  });

  it('valida en JavaScript y no llama a la API si hay errores', async () => {
    const user = userEvent.setup();
    renderDestinos();
    await user.type(screen.getByLabelText('Descripción'), 'corta');
    await user.type(screen.getByLabelText('URL de imagen (opcional)'), 'imagen.jpg');
    await user.click(screen.getByRole('button', { name: 'Guardar Destino' }));

    expect(screen.getByText('La ciudad es obligatoria.')).toBeInTheDocument();
    expect(screen.getByText('Describe el destino con al menos 10 caracteres.')).toBeInTheDocument();
    expect(screen.getByText(/Debe ser una URL/)).toBeInTheDocument();
    expect(screen.getByLabelText('Ciudad')).toHaveClass('is-invalid');
    expect(destinoService.crear).not.toHaveBeenCalled();
  });

  it('en /destinos/:id/editar precarga el destino y lo actualiza con PUT', async () => {
    const user = userEvent.setup();
    destinoService.listar.mockResolvedValue([NATALES]);
    destinoService.obtenerPorId.mockResolvedValueOnce(NATALES);
    destinoService.actualizar.mockResolvedValueOnce({ ...NATALES, descripcion: 'Torres del Paine y fiordos' });

    renderDestinos('/destinos/1/editar');
    expect(screen.getByText('Editar Destino #1')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText('Ciudad')).toHaveValue('Puerto Natales'));

    await user.clear(screen.getByLabelText('Descripción'));
    await user.type(screen.getByLabelText('Descripción'), 'Torres del Paine y fiordos');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() =>
      expect(destinoService.actualizar).toHaveBeenCalledWith('1', expect.objectContaining({ descripcion: 'Torres del Paine y fiordos' }))
    );
    // Al guardar vuelve a /destinos: el formulario queda en modo "Nuevo"
    expect(await screen.findByText('Nuevo Destino')).toBeInTheDocument();
  });

  it('elimina un destino sin paquetes asociados (DELETE)', async () => {
    const user = userEvent.setup();
    destinoService.listar.mockResolvedValueOnce([{ id: 5, ciudad: 'Chiloé', pais: 'Chile', descripcion: 'Isla' }]);
    destinoService.eliminar.mockResolvedValueOnce();

    renderDestinos();
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));
    await waitFor(() => expect(destinoService.eliminar).toHaveBeenCalledWith(5));
  });

  it('bloquea la eliminación si el destino tiene paquetes y muestra alerta', async () => {
    const user = userEvent.setup();
    destinoService.listar.mockResolvedValueOnce([NATALES]);
    paqueteService.listar.mockResolvedValueOnce([{ id: 9, destino: { id: 1 } }]);

    renderDestinos();
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('tiene paquetes turísticos asociados');
    expect(destinoService.eliminar).not.toHaveBeenCalled();
  });

  it('muestra el mensaje del backend cuando responde 400', async () => {
    const user = userEvent.setup();
    destinoService.crear.mockRejectedValueOnce(new Error('ciudad: El nombre de la ciudad es obligatorio'));

    renderDestinos();
    await llenar(user, { ciudad: 'Pucón', pais: 'Chile', descripcion: 'Volcán Villarrica' });
    await user.click(screen.getByRole('button', { name: 'Guardar Destino' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('El nombre de la ciudad es obligatorio');
  });
});
