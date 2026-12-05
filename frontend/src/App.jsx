import { Container } from 'react-bootstrap';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavbarApp from './components/NavbarApp';
import ClientesPage from './pages/ClientesPage';
import DestinosPage from './pages/DestinosPage';
import InicioPage from './pages/InicioPage';
import PaquetesPage from './pages/PaquetesPage';
import ReservasPage from './pages/ReservasPage';

export default function App() {
  return (
    <BrowserRouter>
      <NavbarApp titulo="Nómada Austral" />
      <Container className="pb-5">
        <Routes>
          <Route path="/" element={<InicioPage />} />
          <Route path="/destinos" element={<DestinosPage />} />
          <Route path="/clientes" element={<ClientesPage />} />
          <Route path="/paquetes" element={<PaquetesPage />} />
          <Route path="/reservas" element={<ReservasPage />} />
        </Routes>
      </Container>
    </BrowserRouter>
  );
}
