import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { clienteService, reservaService } from '../api/entidadService';
import ClientesPage from '../pages/ClientesPage';
import { renderConRouter } from './utils/renderConRouter';

jest.mock('../api/entidadService', () => ({
  clienteService: { listar: jest.fn(), obtenerPorId: jest.fn(), crear: jest.fn(), actualizar: jest.fn(), eliminar: jest.fn() },
  reservaService: { listar: jest.fn() },
}));

const MATIAS = { id: 1, nombreCompleto: 'Matías Rojas', email: 'matias@email.cl', telefono: '+56911223344', documentoIdentidad: '19.234.567-7' };
const renderClientes = (ruta) => renderConRouter(ClientesPage, { base: '/clientes', ruta });

const llenar = async (user, datos) => {
  await user.type(screen.getByLabelText('Nombre completo'), datos.nombreCompleto);
  await user.type(screen.getByLabelText('Email'), datos.email);
  await user.type(screen.getByLabelText('Teléfono'), datos.telefono);
  await user.type(screen.getByLabelText(/Documento/), datos.documentoIdentidad);
};

describe('CU-02 ClientesPage', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    clienteService.listar.mockResolvedValue([]);
    reservaService.listar.mockResolvedValue([]);
  });

  it('renderiza los pasajeros obtenidos del backend (GET)', async () => {
    clienteService.listar.mockResolvedValueOnce([MATIAS]);
    renderClientes();
    expect(await screen.findByText('Matías Rojas')).toBeInTheDocument();
    expect(screen.getByText('19.234.567-7')).toBeInTheDocument();
  });

  it('registra un pasajero válido (POST) normalizando email, teléfono y RUT', async () => {
    const user = userEvent.setup();
    clienteService.listar.mockResolvedValueOnce([]).mockResolvedValueOnce([{ ...MATIAS, id: 3, nombreCompleto: 'Ana Pérez' }]);
    clienteService.crear.mockResolvedValueOnce({ id: 3 });

    renderClientes();
    await llenar(user, { nombreCompleto: 'Ana Pérez', email: 'ANA@Mail.cl', telefono: '+56 9 1234 5678', documentoIdentidad: '18.456.789-k' });
    await user.click(screen.getByRole('button', { name: 'Registrar Pasajero' }));

    await waitFor(() =>
      expect(clienteService.crear).toHaveBeenCalledWith({
        nombreCompleto: 'Ana Pérez',
        email: 'ana@mail.cl',
        telefono: '+56912345678',
        documentoIdentidad: '18.456.789-K',
      })
    );
    expect(await screen.findByText('Ana Pérez')).toBeInTheDocument();
  });

  it('marca RUT, email y teléfono inválidos sin llamar a la API', async () => {
    const user = userEvent.setup();
    renderClientes();
    await llenar(user, { nombreCompleto: 'Ana', email: 'ana@', telefono: '1234', documentoIdentidad: '19.234.567-8' });
    await user.click(screen.getByRole('button', { name: 'Registrar Pasajero' }));

    expect(screen.getByText('Ingresa nombre y apellido, solo con letras.')).toBeInTheDocument();
    expect(screen.getByText(/Formato de email inválido/)).toBeInTheDocument();
    expect(screen.getByText('Usa el formato +56912345678.')).toBeInTheDocument();
    expect(screen.getByText(/RUT inválido/)).toBeInTheDocument();
    expect(clienteService.crear).not.toHaveBeenCalled();
  });

  it('asocia labels y autocomplete a los campos del pasajero', async () => {
    renderClientes();
    // Se espera a que termine la carga inicial (GET) antes de revisar el formulario
    await screen.findByText('No hay pasajeros registrados.');
    expect(screen.getByLabelText('Nombre completo')).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText('Email')).toHaveAttribute('autocomplete', 'email');
    expect(screen.getByLabelText('Teléfono')).toHaveAttribute('autocomplete', 'tel');
  });

  it('en /clientes/:id/editar precarga el pasajero y lo actualiza con PUT', async () => {
    const user = userEvent.setup();
    clienteService.listar.mockResolvedValue([MATIAS]);
    clienteService.obtenerPorId.mockResolvedValueOnce(MATIAS);
    clienteService.actualizar.mockResolvedValueOnce(MATIAS);

    renderClientes('/clientes/1/editar');
    await waitFor(() => expect(screen.getByLabelText('Email')).toHaveValue('matias@email.cl'));
    await user.clear(screen.getByLabelText('Email'));
    await user.type(screen.getByLabelText('Email'), 'nuevo@email.cl');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() =>
      expect(clienteService.actualizar).toHaveBeenCalledWith('1', expect.objectContaining({ email: 'nuevo@email.cl' }))
    );
  });

  it('elimina un pasajero sin reservas (DELETE)', async () => {
    const user = userEvent.setup();
    clienteService.listar.mockResolvedValueOnce([{ ...MATIAS, id: 7 }]);
    renderClientes();
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));
    await waitFor(() => expect(clienteService.eliminar).toHaveBeenCalledWith(7));
  });

  it('no elimina un pasajero con reservas y muestra alerta', async () => {
    const user = userEvent.setup();
    clienteService.listar.mockResolvedValueOnce([MATIAS]);
    reservaService.listar.mockResolvedValueOnce([{ id: 4, cliente: { id: 1 } }]);

    renderClientes();
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('tiene reservas asociadas');
    expect(clienteService.eliminar).not.toHaveBeenCalled();
  });
});
