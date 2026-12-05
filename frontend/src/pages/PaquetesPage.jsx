import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { destinoService, paqueteService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import { aNumero, aReferencia, formatoCLP } from '../utils/formulario';

const FORMULARIO_INICIAL = { titulo: '', dias: '', precioPorPersona: '', cuposDisponibles: '', destinoId: '' };

// CU-03: Paquetes Turísticos (GET / POST /api/v1/paquetes) con relación @ManyToOne a Destino
export default function PaquetesPage() {
  const [paquetes, setPaquetes] = useState([]);
  const [destinos, setDestinos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      // Se cargan en paralelo los paquetes y los destinos para el <Form.Select>
      const [listaPaquetes, listaDestinos] = await Promise.all([
        paqueteService.listar(),
        destinoService.listar(),
      ]);
      setPaquetes(listaPaquetes);
      setDestinos(listaDestinos);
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
    // Payload con objeto anidado: destino: { id } (nunca destinoId suelto)
    const payload = {
      titulo: formulario.titulo,
      dias: aNumero(formulario.dias),
      precioPorPersona: aNumero(formulario.precioPorPersona),
      cuposDisponibles: aNumero(formulario.cuposDisponibles),
      destino: aReferencia(formulario.destinoId),
    };
    try {
      setGuardando(true);
      setError('');
      await paqueteService.crear(payload);
      setFormulario(FORMULARIO_INICIAL);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Paquetes Turísticos</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo Paquete</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2" controlId="titulo">
                  <Form.Label>Título</Form.Label>
                  <Form.Control name="titulo" value={formulario.titulo} onChange={handleChange} placeholder="Ej: Circuito W" />
                </Form.Group>
                <Form.Group className="mb-2" controlId="destinoId">
                  <Form.Label>Destino</Form.Label>
                  <Form.Select name="destinoId" value={formulario.destinoId} onChange={handleChange}>
                    <option value="">-- Seleccione un destino --</option>
                    {destinos.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.ciudad}, {d.pais}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                <Row>
                  <Col>
                    <Form.Group className="mb-2" controlId="dias">
                      <Form.Label>Días</Form.Label>
                      <Form.Control type="number" min="1" name="dias" value={formulario.dias} onChange={handleChange} />
                    </Form.Group>
                  </Col>
                  <Col>
                    <Form.Group className="mb-2" controlId="cuposDisponibles">
                      <Form.Label>Cupos</Form.Label>
                      <Form.Control type="number" min="0" name="cuposDisponibles" value={formulario.cuposDisponibles} onChange={handleChange} />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-3" controlId="precioPorPersona">
                  <Form.Label>Tarifa por persona (CLP)</Form.Label>
                  <Form.Control type="number" min="1000" name="precioPorPersona" value={formulario.precioPorPersona} onChange={handleChange} />
                </Form.Group>
                <Button type="submit" variant="success" className="w-100" disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Crear Paquete'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Catálogo de Paquetes</Card.Header>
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
                      <th>Título</th>
                      <th>Destino</th>
                      <th>Días</th>
                      <th>Tarifa</th>
                      <th>Cupos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paquetes.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted">No hay paquetes registrados.</td>
                      </tr>
                    ) : (
                      paquetes.map((p) => (
                        <tr key={p.id}>
                          <td>{p.id}</td>
                          <td>{p.titulo}</td>
                          <td>{p.destino?.ciudad}</td>
                          <td>{p.dias}</td>
                          <td>{formatoCLP(p.precioPorPersona)}</td>
                          <td>
                            <Badge bg={p.cuposDisponibles > 0 ? 'success' : 'danger'}>{p.cuposDisponibles}</Badge>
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
