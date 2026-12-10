import { Container } from 'react-bootstrap';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavbarApp from './components/NavbarApp';
import RutaProtegida from './components/RutaProtegida';
import { AuthProvider } from './context/AuthContext';
import ClientesPage from './pages/ClientesPage';
import DestinosPage from './pages/DestinosPage';
import InicioPage from './pages/InicioPage';
import LoginPage from './pages/LoginPage';
import NoAutorizadoPage from './pages/NoAutorizadoPage';
import PaquetesPage from './pages/PaquetesPage';
import ReservasPage from './pages/ReservasPage';

const SOLO_ADMIN = ['ADMIN'];
const TODOS = ['ADMIN', 'CLIENTE'];

// Rutas de la aplicación. Se exportan sin BrowserRouter para poder probarlas con MemoryRouter.
export function RutasApp() {
  return (
    <>
      <NavbarApp titulo="Nómada Austral" />
      <Container as="main" className="pb-5">
        <Routes>
          {/* Públicas */}
          <Route path="/" element={<InicioPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/no-autorizado" element={<NoAutorizadoPage />} />

          {/* Privadas: requieren sesión y rol */}
          <Route path="/destinos" element={<RutaProtegida roles={SOLO_ADMIN}><DestinosPage /></RutaProtegida>} />
          <Route path="/destinos/:id/editar" element={<RutaProtegida roles={SOLO_ADMIN}><DestinosPage /></RutaProtegida>} />
          <Route path="/clientes" element={<RutaProtegida roles={SOLO_ADMIN}><ClientesPage /></RutaProtegida>} />
          <Route path="/clientes/:id/editar" element={<RutaProtegida roles={SOLO_ADMIN}><ClientesPage /></RutaProtegida>} />
          <Route path="/paquetes" element={<RutaProtegida roles={SOLO_ADMIN}><PaquetesPage /></RutaProtegida>} />
          <Route path="/paquetes/:id/editar" element={<RutaProtegida roles={SOLO_ADMIN}><PaquetesPage /></RutaProtegida>} />
          <Route path="/reservas" element={<RutaProtegida roles={TODOS}><ReservasPage /></RutaProtegida>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RutasApp />
      </BrowserRouter>
    </AuthProvider>
  );
}
