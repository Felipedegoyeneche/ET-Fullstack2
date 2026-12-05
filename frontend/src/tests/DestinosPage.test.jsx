import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { destinoService, paqueteService } from '../api/entidadService';
import DestinosPage from '../pages/DestinosPage';

// vi.mock reemplaza el módulo de servicios: no hay HTTP real, el test es rápido y determinista
vi.mock('../api/entidadService', () => ({
  destinoService: { listar: vi.fn(), crear: vi.fn(), eliminar: vi.fn() },
  paqueteService: { listar: vi.fn() },
}));

describe('CU-01 DestinosPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    destinoService.listar.mockResolvedValue([]);
    paqueteService.listar.mockResolvedValue([]);
  });

  it('renderiza los destinos obtenidos del backend', async () => {
    destinoService.listar.mockResolvedValueOnce([
      { id: 1, ciudad: 'Puerto Natales', pais: 'Chile', descripcion: 'Patagonia' },
    ]);
    render(<DestinosPage />);
    expect(await screen.findByText('Puerto Natales')).toBeInTheDocument();
    expect(screen.getByText('Patagonia')).toBeInTheDocument();
  });

  it('crea un destino con el payload del formulario y recarga la tabla', async () => {
    const user = userEvent.setup();
    destinoService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: 2, ciudad: 'Pucón', pais: 'Chile', descripcion: 'Volcán' }]);
    destinoService.crear.mockResolvedValueOnce({ id: 2 });

    render(<DestinosPage />);
    await user.type(screen.getByLabelText('Ciudad'), 'Pucón');
    await user.type(screen.getByLabelText('País'), 'Chile');
    await user.type(screen.getByLabelText('Descripción'), 'Volcán');
    await user.click(screen.getByRole('button', { name: /Guardar Destino/i }));

    await waitFor(() =>
      expect(destinoService.crear).toHaveBeenCalledWith({
        ciudad: 'Pucón',
        pais: 'Chile',
        descripcion: 'Volcán',
        imagenUrl: '',
      })
    );
    expect(await screen.findByText('Pucón')).toBeInTheDocument();
  });

  it('elimina un destino sin paquetes asociados', async () => {
    const user = userEvent.setup();
    destinoService.listar.mockResolvedValueOnce([{ id: 5, ciudad: 'Chiloé', pais: 'Chile', descripcion: 'Isla' }]);
    destinoService.eliminar.mockResolvedValueOnce();

    render(<DestinosPage />);
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));

    await waitFor(() => expect(destinoService.eliminar).toHaveBeenCalledWith(5));
  });

  it('bloquea la eliminación si el destino tiene paquetes y muestra alerta', async () => {
    const user = userEvent.setup();
    destinoService.listar.mockResolvedValueOnce([{ id: 1, ciudad: 'Puerto Natales', pais: 'Chile', descripcion: 'x' }]);
    paqueteService.listar.mockResolvedValueOnce([{ id: 9, destino: { id: 1 } }]);

    render(<DestinosPage />);
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('tiene paquetes turísticos asociados');
    expect(destinoService.eliminar).not.toHaveBeenCalled();
  });

  it('muestra la alerta de validación cuando el backend responde 400', async () => {
    const user = userEvent.setup();
    destinoService.crear.mockRejectedValueOnce(new Error('ciudad: El nombre de la ciudad es obligatorio'));

    render(<DestinosPage />);
    await user.click(screen.getByRole('button', { name: /Guardar Destino/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('El nombre de la ciudad es obligatorio');
  });
});
