import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clienteService, reservaService } from '../api/entidadService';
import ClientesPage from '../pages/ClientesPage';

vi.mock('../api/entidadService', () => ({
  clienteService: { listar: vi.fn(), crear: vi.fn(), eliminar: vi.fn() },
  reservaService: { listar: vi.fn() },
}));

describe('CU-02 ClientesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    clienteService.listar.mockResolvedValue([]);
    reservaService.listar.mockResolvedValue([]);
  });

  it('renderiza los pasajeros obtenidos del backend', async () => {
    clienteService.listar.mockResolvedValueOnce([
      { id: 1, nombreCompleto: 'Matías Rojas', email: 'm@r.cl', telefono: '+569', documentoIdentidad: '19.234.567-8' },
    ]);
    render(<ClientesPage />);
    expect(await screen.findByText('Matías Rojas')).toBeInTheDocument();
    expect(screen.getByText('19.234.567-8')).toBeInTheDocument();
  });

  it('registra un pasajero y recarga la tabla', async () => {
    const user = userEvent.setup();
    clienteService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: 3, nombreCompleto: 'Ana Pérez', email: 'ana@mail.cl', telefono: '+56911', documentoIdentidad: '1-9' }]);
    clienteService.crear.mockResolvedValueOnce({ id: 3 });

    render(<ClientesPage />);
    await user.type(screen.getByLabelText('Nombre completo'), 'Ana Pérez');
    await user.type(screen.getByLabelText('Email'), 'ana@mail.cl');
    await user.type(screen.getByLabelText('Teléfono'), '+56911');
    await user.type(screen.getByLabelText(/Documento/), '1-9');
    await user.click(screen.getByRole('button', { name: /Registrar Pasajero/i }));

    await waitFor(() =>
      expect(clienteService.crear).toHaveBeenCalledWith({
        nombreCompleto: 'Ana Pérez',
        email: 'ana@mail.cl',
        telefono: '+56911',
        documentoIdentidad: '1-9',
      })
    );
    expect(await screen.findByText('Ana Pérez')).toBeInTheDocument();
  });

  it('elimina un pasajero sin reservas', async () => {
    const user = userEvent.setup();
    clienteService.listar.mockResolvedValueOnce([{ id: 7, nombreCompleto: 'Luis', email: 'l@l.cl', telefono: '1', documentoIdentidad: '2' }]);

    render(<ClientesPage />);
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));

    await waitFor(() => expect(clienteService.eliminar).toHaveBeenCalledWith(7));
  });

  it('no elimina un pasajero con reservas y muestra alerta', async () => {
    const user = userEvent.setup();
    clienteService.listar.mockResolvedValueOnce([{ id: 1, nombreCompleto: 'Matías', email: 'm@m.cl', telefono: '1', documentoIdentidad: '2' }]);
    reservaService.listar.mockResolvedValueOnce([{ id: 4, cliente: { id: 1 } }]);

    render(<ClientesPage />);
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('tiene reservas asociadas');
    expect(clienteService.eliminar).not.toHaveBeenCalled();
  });
});
