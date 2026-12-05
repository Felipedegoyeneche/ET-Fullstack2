import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { destinoService, paqueteService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const FORMULARIO_INICIAL = { ciudad: '', pais: '', descripcion: '', imagenUrl: '' };

// CU-01: Gestión de Destinos (GET / POST / DELETE /api/v1/destinos)
export default function DestinosPage() {
  const [destinos, setDestinos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setDestinos(await destinoService.listar());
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
      await destinoService.crear(formulario);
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
      // El backend (SQLite) no bloquea el borrado de un destino con paquetes y deja
      // paquetes huérfanos que rompen GET /paquetes. Se valida antes de eliminar.
      const paquetes = await paqueteService.listar();
      if (paquetes.some((p) => p.destino?.id === id)) {
        setError('No se puede eliminar el destino: tiene paquetes turísticos asociados.');
        return;
      }
      await destinoService.eliminar(id);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Gestión de Destinos</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo Destino</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2" controlId="ciudad">
                  <Form.Label>Ciudad</Form.Label>
                  <Form.Control name="ciudad" value={formulario.ciudad} onChange={handleChange} placeholder="Ej: Puerto Natales" />
                </Form.Group>
                <Form.Group className="mb-2" controlId="pais">
                  <Form.Label>País</Form.Label>
                  <Form.Control name="pais" value={formulario.pais} onChange={handleChange} placeholder="Ej: Chile" />
                </Form.Group>
                <Form.Group className="mb-2" controlId="descripcion">
                  <Form.Label>Descripción</Form.Label>
                  <Form.Control as="textarea" rows={2} name="descripcion" value={formulario.descripcion} onChange={handleChange} />
                </Form.Group>
                <Form.Group className="mb-3" controlId="imagenUrl">
                  <Form.Label>URL de imagen (opcional)</Form.Label>
                  <Form.Control name="imagenUrl" value={formulario.imagenUrl} onChange={handleChange} placeholder="https://..." />
                </Form.Group>
                <Button type="submit" variant="success" className="w-100" disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Guardar Destino'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Destinos Registrados</Card.Header>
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
                      <th>Ciudad</th>
                      <th>País</th>
                      <th>Descripción</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {destinos.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center text-muted">No hay destinos registrados.</td>
                      </tr>
                    ) : (
                      destinos.map((d) => (
                        <tr key={d.id}>
                          <td>{d.id}</td>
                          <td>{d.ciudad}</td>
                          <td>{d.pais}</td>
                          <td>{d.descripcion}</td>
                          <td>
                            <Button variant="outline-danger" size="sm" onClick={() => handleEliminar(d.id)}>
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
