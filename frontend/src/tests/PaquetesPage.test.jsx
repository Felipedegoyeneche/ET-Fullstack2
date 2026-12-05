import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { destinoService, paqueteService } from '../api/entidadService';
import PaquetesPage from '../pages/PaquetesPage';

vi.mock('../api/entidadService', () => ({
  paqueteService: { listar: vi.fn(), crear: vi.fn() },
  destinoService: { listar: vi.fn() },
}));

const DESTINOS = [
  { id: 1, ciudad: 'Puerto Natales', pais: 'Chile' },
  { id: 2, ciudad: 'San Pedro de Atacama', pais: 'Chile' },
];

describe('CU-03 PaquetesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    paqueteService.listar.mockResolvedValue([]);
    destinoService.listar.mockResolvedValue(DESTINOS);
  });

  it('lista paquetes con su destino, tarifa y cupos', async () => {
    paqueteService.listar.mockResolvedValueOnce([
      { id: 1, titulo: 'Circuito W', dias: 5, precioPorPersona: 520000, cuposDisponibles: 10, destino: DESTINOS[0] },
    ]);
    render(<PaquetesPage />);
    expect(await screen.findByText('Circuito W')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Puerto Natales' })).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('carga los destinos en el <Form.Select>', async () => {
    render(<PaquetesPage />);
    expect(await screen.findByRole('option', { name: 'San Pedro de Atacama, Chile' })).toBeInTheDocument();
  });

  it('envía el destino como objeto anidado { id } y números convertidos', async () => {
    const user = userEvent.setup();
    paqueteService.crear.mockResolvedValueOnce({ id: 3 });

    render(<PaquetesPage />);
    await screen.findByRole('option', { name: 'San Pedro de Atacama, Chile' });
    await user.type(screen.getByLabelText('Título'), 'Valle de la Luna');
    await user.selectOptions(screen.getByLabelText('Destino'), '2');
    await user.type(screen.getByLabelText('Días'), '4');
    await user.type(screen.getByLabelText('Cupos'), '15');
    await user.type(screen.getByLabelText(/Tarifa/), '380000');
    await user.click(screen.getByRole('button', { name: /Crear Paquete/i }));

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

  it('muestra alerta si el backend rechaza el paquete (400)', async () => {
    const user = userEvent.setup();
    paqueteService.crear.mockRejectedValueOnce(new Error('destino: Debe asociar un destino válido'));

    render(<PaquetesPage />);
    await user.click(screen.getByRole('button', { name: /Crear Paquete/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Debe asociar un destino válido');
    expect(paqueteService.crear).toHaveBeenCalledWith(expect.objectContaining({ destino: null }));
  });
});
