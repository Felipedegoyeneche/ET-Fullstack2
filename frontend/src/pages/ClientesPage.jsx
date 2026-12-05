import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { clienteService, reservaService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const FORMULARIO_INICIAL = { nombreCompleto: '', email: '', telefono: '', documentoIdentidad: '' };

// CU-02: Registro de Pasajeros (GET / POST / DELETE /api/v1/clientes)
export default function ClientesPage() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setClientes(await clienteService.listar());
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setGuardando(true);
      setError('');
      await clienteService.crear(formulario);
      setFormulario(FORMULARIO_INICIAL);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id) => {
    try {
      setError('');
      // Un pasajero con reservas no se elimina: dejaría reservas huérfanas en SQLite.
      const reservas = await reservaService.listar();
      if (reservas.some((r) => r.cliente?.id === id)) {
        setError('No se puede eliminar el pasajero: tiene reservas asociadas.');
        return;
      }
      await clienteService.eliminar(id);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Registro de Pasajeros</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo Pasajero</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2" controlId="nombreCompleto">
                  <Form.Label>Nombre completo</Form.Label>
                  <Form.Control name="nombreCompleto" value={formulario.nombreCompleto} onChange={handleChange} placeholder="Ej: Camila Valdés" />
                </Form.Group>
                <Form.Group className="mb-2" controlId="email">
                  <Form.Label>Email</Form.Label>
                  <Form.Control type="email" name="email" value={formulario.email} onChange={handleChange} placeholder="correo@ejemplo.cl" />
                </Form.Group>
                <Form.Group className="mb-2" controlId="telefono">
                  <Form.Label>Teléfono</Form.Label>
                  <Form.Control name="telefono" value={formulario.telefono} onChange={handleChange} placeholder="+56912345678" />
                </Form.Group>
                <Form.Group className="mb-3" controlId="documentoIdentidad">
                  <Form.Label>Documento (RUT / Pasaporte)</Form.Label>
                  <Form.Control name="documentoIdentidad" value={formulario.documentoIdentidad} onChange={handleChange} placeholder="18.456.789-2" />
                </Form.Group>
                <Button type="submit" variant="success" className="w-100" disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Registrar Pasajero'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Pasajeros Registrados</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" />
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Teléfono</th>
                      <th>Documento</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientes.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted">No hay pasajeros registrados.</td>
                      </tr>
                    ) : (
                      clientes.map((c) => (
                        <tr key={c.id}>
                          <td>{c.id}</td>
                          <td>{c.nombreCompleto}</td>
                          <td>{c.email}</td>
                          <td>{c.telefono}</td>
                          <td>{c.documentoIdentidad}</td>
                          <td>
                            <Button variant="outline-danger" size="sm" onClick={() => handleEliminar(c.id)}>
                              Eliminar
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
