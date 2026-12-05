import { Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';

export default function NavbarApp({ titulo = 'Sistema Fullstack' }) {
  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4 shadow-sm">
      <Container>
        <Navbar.Brand as={Link} to="/">
          {titulo}
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>
              Inicio
            </Nav.Link>
            <Nav.Link as={NavLink} to="/destinos">
              Destinos
            </Nav.Link>
            <Nav.Link as={NavLink} to="/clientes">
              Pasajeros
            </Nav.Link>
            <Nav.Link as={NavLink} to="/paquetes">
              Paquetes
            </Nav.Link>
            <Nav.Link as={NavLink} to="/reservas">
              Reservas
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
