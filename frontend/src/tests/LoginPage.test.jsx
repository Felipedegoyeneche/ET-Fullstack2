import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authService } from '../api/authService';
import { CLAVE_SESION } from '../api/axiosConfig';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';

vi.mock('../api/authService', () => ({ authService: { login: vi.fn() } }));

const renderLogin = () =>
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Página de inicio</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );

describe('LoginPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it('asocia labels a los inputs y define autocomplete', () => {
    renderLogin();
    expect(screen.getByLabelText('Usuario')).toHaveAttribute('autocomplete', 'username');
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('autocomplete', 'current-password');
  });

  it('muestra errores de validación y no llama a la API si el formulario está vacío', async () => {
    const user = userEvent.setup();
    renderLogin();
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(screen.getByText('Ingresa tu nombre de usuario.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa tu contraseña.')).toBeInTheDocument();
    expect(screen.getByLabelText('Usuario')).toHaveClass('is-invalid');
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('inicia sesión, guarda el token y redirige al inicio', async () => {
    const user = userEvent.setup();
    authService.login.mockResolvedValueOnce({ token: 'jwt-falso', username: 'admin', rol: 'ADMIN' });
    renderLogin();

    await user.type(screen.getByLabelText('Usuario'), 'admin');
    await user.type(screen.getByLabelText('Contraseña'), 'secreto1');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Página de inicio')).toBeInTheDocument();
    expect(authService.login).toHaveBeenCalledWith('admin', 'secreto1');
    expect(JSON.parse(localStorage.getItem(CLAVE_SESION)).token).toBe('jwt-falso');
  });

  it('muestra el mensaje del servidor cuando las credenciales son incorrectas', async () => {
    const user = userEvent.setup();
    authService.login.mockRejectedValueOnce(new Error('Usuario o contraseña incorrectos.'));
    renderLogin();

    await user.type(screen.getByLabelText('Usuario'), 'admin');
    await user.type(screen.getByLabelText('Contraseña'), 'incorrecta');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos.');
    await waitFor(() => expect(localStorage.getItem(CLAVE_SESION)).toBeNull());
  });
});
