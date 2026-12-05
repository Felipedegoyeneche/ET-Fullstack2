import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clienteService, paqueteService, reservaService } from '../api/entidadService';
import ReservasPage from '../pages/ReservasPage';

vi.mock('../api/entidadService', () => ({
  reservaService: { listar: vi.fn(), crear: vi.fn(), cancelar: vi.fn() },
  clienteService: { listar: vi.fn() },
  paqueteService: { listar: vi.fn() },
}));

// Fecha siempre futura para que la validación "no anterior a hoy" no caduque
const FECHA = `${new Date().getFullYear() + 1}-01-15`;
const CLIENTES = [{ id: 1, nombreCompleto: 'Matías Rojas' }];
const paquete = (cupos) => ({ id: 1, titulo: 'Circuito W', precioPorPersona: 520000, cuposDisponibles: cupos });

const llenarFormulario = async (user, pasajeros) => {
  await screen.findByRole('option', { name: 'Matías Rojas' });
  await user.selectOptions(screen.getByLabelText('Pasajero'), '1');
  await user.selectOptions(screen.getByLabelText('Paquete turístico'), '1');
  await user.type(screen.getByLabelText('Fecha de viaje'), FECHA);
  await user.clear(screen.getByLabelText('Cantidad de pasajeros'));
  await user.type(screen.getByLabelText('Cantidad de pasajeros'), String(pasajeros));
  await user.click(screen.getByRole('button', { name: 'Reservar' }));
};

describe('CU-04 ReservasPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    reservaService.listar.mockResolvedValue([]);
    clienteService.listar.mockResolvedValue(CLIENTES);
    paqueteService.listar.mockResolvedValue([paquete(10)]);
  });

  it('crea la reserva con objetos anidados y refleja el descuento de cupos', async () => {
    const user = userEvent.setup();
    reservaService.crear.mockResolvedValueOnce({ id: 1, totalPagar: 1040000 });

    render(<ReservasPage />);
    expect(await screen.findByTestId('cupos-1')).toHaveTextContent('10');

    // Tras crear la reserva el backend devuelve el paquete con 2 cupos menos
    paqueteService.listar.mockResolvedValue([paquete(8)]);
    await llenarFormulario(user, 2);

    expect(reservaService.crear).toHaveBeenCalledWith({
      fechaViaje: FECHA,
      cantidadPasajeros: 2,
      cliente: { id: 1 },
      paqueteTuristico: { id: 1 },
    });
    expect(await screen.findByText(/Reserva #1 confirmada/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('cupos-1')).toHaveTextContent('8'));
  });

  it('valida en el cliente que la cantidad no supere los cupos del paquete', async () => {
    const user = userEvent.setup();
    render(<ReservasPage />);
    await llenarFormulario(user, 99);

    expect(screen.getByText('Solo quedan 10 cupos en este paquete.')).toBeInTheDocument();
    expect(screen.getByLabelText('Cantidad de pasajeros')).toHaveClass('is-invalid');
    expect(reservaService.crear).not.toHaveBeenCalled();
  });

  it('muestra la alerta 400 del backend y conserva el formulario', async () => {
    const user = userEvent.setup();
    // Otro usuario tomó los cupos entre la carga y el envío: el backend rechaza
    reservaService.crear.mockRejectedValueOnce(new Error('Cupos insuficientes. Disponibles: 1'));

    render(<ReservasPage />);
    await llenarFormulario(user, 2);

    expect(await screen.findByRole('alert')).toHaveTextContent('Cupos insuficientes. Disponibles: 1');
    expect(screen.getByLabelText('Cantidad de pasajeros')).toHaveValue(2);
  });

  it('cancela una reserva con PATCH y recarga los datos', async () => {
    const user = userEvent.setup();
    reservaService.listar.mockResolvedValueOnce([
      { id: 4, cliente: CLIENTES[0], paqueteTuristico: paquete(8), fechaViaje: '2027-01-15', cantidadPasajeros: 2, totalPagar: 1040000, estado: 'CONFIRMADA' },
    ]);
    reservaService.cancelar.mockResolvedValueOnce({ id: 4, estado: 'CANCELADA' });

    render(<ReservasPage />);
    const fila = (await screen.findByText('2027-01-15')).closest('tr');
    await user.click(within(fila).getByRole('button', { name: 'Cancelar' }));

    await waitFor(() => expect(reservaService.cancelar).toHaveBeenCalledWith(4));
    expect(await screen.findByText(/Reserva #4 cancelada/)).toBeInTheDocument();
    expect(reservaService.listar).toHaveBeenCalledTimes(2);
  });
});
