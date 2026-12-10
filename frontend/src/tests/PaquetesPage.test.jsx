import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { destinoService, paqueteService, reservaService } from '../api/entidadService';
import PaquetesPage from '../pages/PaquetesPage';
import { renderConRouter } from './utils/renderConRouter';

vi.mock('../api/entidadService', () => ({
  paqueteService: { listar: vi.fn(), obtenerPorId: vi.fn(), crear: vi.fn(), actualizar: vi.fn(), eliminar: vi.fn() },
  destinoService: { listar: vi.fn() },
  reservaService: { listar: vi.fn() },
}));

const DESTINOS = [
  { id: 1, ciudad: 'Puerto Natales', pais: 'Chile' },
  { id: 2, ciudad: 'San Pedro de Atacama', pais: 'Chile' },
];
const CIRCUITO_W = { id: 1, titulo: 'Circuito W', dias: 5, precioPorPersona: 520000, cuposDisponibles: 10, destino: DESTINOS[0] };
const renderPaquetes = (ruta) => renderConRouter(PaquetesPage, { base: '/paquetes', ruta });

const llenar = async (user) => {
  await screen.findByRole('option', { name: 'San Pedro de Atacama, Chile' });
  await user.type(screen.getByLabelText('Título'), 'Valle de la Luna');
  await user.selectOptions(screen.getByLabelText('Destino'), '2');
  await user.type(screen.getByLabelText('Días'), '4');
  await user.type(screen.getByLabelText('Cupos'), '15');
  await user.type(screen.getByLabelText(/Tarifa/), '380000');
};

describe('CU-03 PaquetesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    paqueteService.listar.mockResolvedValue([]);
    destinoService.listar.mockResolvedValue(DESTINOS);
    reservaService.listar.mockResolvedValue([]);
  });

  it('lista paquetes con su destino, tarifa y cupos', async () => {
    paqueteService.listar.mockResolvedValueOnce([CIRCUITO_W]);
    renderPaquetes();
    expect(await screen.findByText('Circuito W')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Puerto Natales' })).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('carga los destinos en el <Form.Select>', async () => {
    renderPaquetes();
    expect(await screen.findByRole('option', { name: 'San Pedro de Atacama, Chile' })).toBeInTheDocument();
  });

  it('envía el destino como objeto anidado { id } y números convertidos (POST)', async () => {
    const user = userEvent.setup();
    paqueteService.crear.mockResolvedValueOnce({ id: 3 });
    renderPaquetes();
    await llenar(user);
    await user.click(screen.getByRole('button', { name: 'Crear Paquete' }));

    await waitFor(() =>
      expect(paqueteService.crear).toHaveBeenCalledWith({
        titulo: 'Valle de la Luna',
        dias: 4,
        precioPorPersona: 380000,
        cuposDisponibles: 15,
        destino: { id: 2 },
      })
    );
  });

  it('valida destino, días y tarifa antes de enviar', async () => {
    const user = userEvent.setup();
    renderPaquetes();
    await user.type(screen.getByLabelText('Título'), 'Tour');
    await user.type(screen.getByLabelText('Días'), '0');
    await user.type(screen.getByLabelText(/Tarifa/), '500');
    await user.click(screen.getByRole('button', { name: 'Crear Paquete' }));

    expect(screen.getByText('El título debe tener al menos 5 caracteres.')).toBeInTheDocument();
    expect(screen.getByText('Selecciona un destino.')).toBeInTheDocument();
    expect(screen.getByText('Entre 1 y 60 días.')).toBeInTheDocument();
    expect(screen.getByText('La tarifa mínima es $1.000.')).toBeInTheDocument();
    expect(paqueteService.crear).not.toHaveBeenCalled();
  });

  it('en /paquetes/:id/editar precarga el paquete y lo actualiza con PUT', async () => {
    const user = userEvent.setup();
    paqueteService.listar.mockResolvedValue([CIRCUITO_W]);
    paqueteService.obtenerPorId.mockResolvedValueOnce(CIRCUITO_W);
    paqueteService.actualizar.mockResolvedValueOnce(CIRCUITO_W);

    renderPaquetes('/paquetes/1/editar');
    await waitFor(() => expect(screen.getByLabelText('Destino')).toHaveValue('1'));
    await user.clear(screen.getByLabelText('Cupos'));
    await user.type(screen.getByLabelText('Cupos'), '20');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() =>
      expect(paqueteService.actualizar).toHaveBeenCalledWith('1', expect.objectContaining({ cuposDisponibles: 20, destino: { id: 1 } }))
    );
  });

  it('no elimina un paquete con reservas y muestra alerta', async () => {
    const user = userEvent.setup();
    paqueteService.listar.mockResolvedValueOnce([CIRCUITO_W]);
    reservaService.listar.mockResolvedValueOnce([{ id: 2, paqueteTuristico: { id: 1 } }]);

    renderPaquetes();
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('tiene reservas asociadas');
    expect(paqueteService.eliminar).not.toHaveBeenCalled();
  });

  it('muestra el mensaje del backend si rechaza el paquete (400)', async () => {
    const user = userEvent.setup();
    paqueteService.crear.mockRejectedValueOnce(new Error('destino: Debe asociar un destino válido'));
    renderPaquetes();
    await llenar(user);
    await user.click(screen.getByRole('button', { name: 'Crear Paquete' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Debe asociar un destino válido');
  });
});
