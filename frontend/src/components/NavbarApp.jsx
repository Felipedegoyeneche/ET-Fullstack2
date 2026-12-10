import { startTransition } from 'react';
import { Badge, Button, Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Enlaces del menú y los roles que pueden verlos (coincide con las rutas de App.jsx)
const ENLACES = [
  { ruta: '/destinos', texto: 'Destinos', roles: ['ADMIN'] },
  { ruta: '/clientes', texto: 'Pasajeros', roles: ['ADMIN'] },
  { ruta: '/paquetes', texto: 'Paquetes', roles: ['ADMIN'] },
  { ruta: '/reservas', texto: 'Reservas', roles: ['ADMIN', 'CLIENTE'] },
];

export default function NavbarApp({ titulo = 'Sistema Fullstack' }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const cerrarSesion = () => {
    // React Router navega dentro de una transición: el logout va en la misma
    // transición para que RutaProtegida no redirija antes con el aviso de "debes iniciar sesión".
    startTransition(() => {
      navigate('/login', { replace: true });
      logout();
    });
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4 shadow-sm" as="header">
      <Container>
        <Navbar.Brand as={Link} to="/">
          {titulo}
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="me-auto" as="nav" aria-label="Menú principal">
            <Nav.Link as={NavLink} to="/" end>
              Inicio
            </Nav.Link>
            {usuario &&
              ENLACES.filter((e) => e.roles.includes(usuario.rol)).map((e) => (
                <Nav.Link as={NavLink} to={e.ruta} key={e.ruta}>
                  {e.texto}
                </Nav.Link>
              ))}
          </Nav>
          {usuario ? (
            <div className="d-flex align-items-center gap-2">
              <span className="text-light">
                {usuario.username} <Badge bg={usuario.rol === 'ADMIN' ? 'warning' : 'info'}>{usuario.rol}</Badge>
              </span>
              <Button variant="outline-light" size="sm" onClick={cerrarSesion}>
                Cerrar sesión
              </Button>
            </div>
          ) : (
            <Button as={Link} to="/login" variant="outline-light" size="sm">
              Iniciar sesión
            </Button>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
