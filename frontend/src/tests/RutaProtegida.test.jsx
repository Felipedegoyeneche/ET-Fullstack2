import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CLAVE_SESION } from '../api/axiosConfig';
import { RutasApp } from '../App';
import { AuthProvider } from '../context/AuthContext';

// Las páginas privadas cargan datos al montarse: se simulan los servicios
jest.mock('../api/entidadService', () => {
  const crud = () => ({ listar: jest.fn().mockResolvedValue([]) });
  return {
    destinoService: crud(),
    clienteService: crud(),
    paqueteService: crud(),
    reservaService: crud(),
  };
});

const iniciarSesionComo = (rol) =>
  localStorage.setItem(CLAVE_SESION, JSON.stringify({ token: 't', username: rol.toLowerCase(), rol }));

const renderEn = (ruta) =>
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[ruta]}>
        <RutasApp />
      </MemoryRouter>
    </AuthProvider>
  );

describe('Rutas protegidas (react-router + rol)', () => {
  beforeEach(() => localStorage.clear());

  it('sin sesión, /destinos redirige al login', async () => {
    renderEn('/destinos');
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(screen.getByText('Debes iniciar sesión para acceder a esa sección.')).toBeInTheDocument();
  });

  it('un CLIENTE que entra a /destinos por URL ve acceso denegado', async () => {
    iniciarSesionComo('CLIENTE');
    renderEn('/destinos');
    expect(await screen.findByText('Acceso denegado (403)')).toBeInTheDocument();
  });

  it('un CLIENTE puede entrar a /reservas', async () => {
    iniciarSesionComo('CLIENTE');
    renderEn('/reservas');
    expect(await screen.findByText('No hay reservas registradas.')).toBeInTheDocument();
    expect(screen.queryByText('Acceso denegado (403)')).not.toBeInTheDocument();
  });

  it('un ADMIN ve todos los módulos en el menú y su rol', async () => {
    iniciarSesionComo('ADMIN');
    renderEn('/destinos');
    expect(await screen.findByText('No hay destinos registrados.')).toBeInTheDocument();
    const menu = screen.getByRole('navigation', { name: 'Menú principal' });
    for (const texto of ['Destinos', 'Pasajeros', 'Paquetes', 'Reservas']) {
      expect(menu).toHaveTextContent(texto);
    }
    expect(screen.getByText('ADMIN')).toBeInTheDocument();
  });

  it('el CLIENTE no ve en el menú los módulos de administración', () => {
    iniciarSesionComo('CLIENTE');
    renderEn('/');
    const menu = screen.getByRole('navigation', { name: 'Menú principal' });
    expect(menu).toHaveTextContent('Reservas');
    expect(menu).not.toHaveTextContent('Destinos');
  });
});
