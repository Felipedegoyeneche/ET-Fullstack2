import { Button, Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const modulos = [
  { ruta: '/destinos', titulo: 'CU-01 Destinos', texto: 'Crear, consultar, editar y eliminar destinos.' },
  { ruta: '/clientes', titulo: 'CU-02 Pasajeros', texto: 'Registrar, editar y eliminar pasajeros (RUT validado).' },
  { ruta: '/paquetes', titulo: 'CU-03 Paquetes', texto: 'CRUD de paquetes turísticos asociados a un destino.' },
  { ruta: '/reservas', titulo: 'CU-04 Reservas', texto: 'Reservar (descuenta cupos) y cancelar.' },
];

export default function InicioPage() {
  return (
    <>
      <h2 className="mb-1">Nómada Austral</h2>
      <p className="text-muted mb-4">
        Agencia de turismo. Frontend React + Vite conectado a la API REST de Spring Boot (puerto 8081).
      </p>
      <Row className="g-3">
        {modulos.map((m) => (
          <Col md={6} lg={3} key={m.ruta}>
            <Card className="h-100 shadow-sm">
              <Card.Body className="d-flex flex-column">
                <Card.Title>{m.titulo}</Card.Title>
                <Card.Text className="text-muted flex-grow-1">{m.texto}</Card.Text>
                <Button as={Link} to={m.ruta} variant="primary">
                  Ir al módulo
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  );
}
