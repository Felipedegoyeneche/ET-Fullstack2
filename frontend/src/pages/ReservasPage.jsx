import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { clienteService, paqueteService, reservaService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import { aNumero, aReferencia, formatoCLP } from '../utils/formulario';

const FORMULARIO_INICIAL = { clienteId: '', paqueteId: '', fechaViaje: '', cantidadPasajeros: '1' };

// CU-04: Reservas y Cupos
// POST /reservas descuenta cupos del paquete; PATCH /reservas/{id}/cancelar los devuelve.
// Si no hay cupos suficientes el backend responde 400 y se muestra la alerta.
export default function ReservasPage() {
  const [reservas, setReservas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [paquetes, setPaquetes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);

  // Recarga reservas y paquetes: así los cupos actualizados se ven al instante
  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [listaReservas, listaClientes, listaPaquetes] = await Promise.all([
        reservaService.listar(),
        clienteService.listar(),
        paqueteService.listar(),
      ]);
      setReservas(listaReservas);
      setClientes(listaClientes);
      setPaquetes(listaPaquetes);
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
    const payload = {
      fechaViaje: formulario.fechaViaje,
      cantidadPasajeros: aNumero(formulario.cantidadPasajeros),
      cliente: aReferencia(formulario.clienteId),
      paqueteTuristico: aReferencia(formulario.paqueteId),
    };
    setGuardando(true);
    setError('');
    setExito('');
    try {
      const reserva = await reservaService.crear(payload);
      setFormulario(FORMULARIO_INICIAL);
      setExito(`Reserva #${reserva.id} confirmada. Total: ${formatoCLP(reserva.totalPagar)}`);
    } catch (err) {
      // Error de negocio (ej. "Cupos insuficientes") -> se conserva el formulario
      setError(err.message);
      setGuardando(false);
      return;
    }
    // La reserva ya se creó: un error al recargar no debe invitar a reservar de nuevo
    await cargarDatos();
    setGuardando(false);
  };

  const handleCancelar = async (id) => {
    try {
      setError('');
      setExito('');
      await reservaService.cancelar(id);
      setExito(`Reserva #${id} cancelada. Los cupos fueron devueltos al paquete.`);
    } catch (err) {
      setError(err.message);
      return;
    }
    await cargarDatos();
  };

  return (
    <div>
      <h2 className="mb-3">Reservas y Cupos</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />
      {exito && (
        <div className="alert alert-success" role="status">
          {exito}
        </div>
      )}

      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm mb-4">
            <Card.Header as="h5">Nueva Reserva</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2" controlId="clienteId">
                  <Form.Label>Pasajero</Form.Label>
                  <Form.Select name="clienteId" value={formulario.clienteId} onChange={handleChange}>
                    <option value="">-- Seleccione un pasajero --</option>
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombreCompleto}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                <Form.Group className="mb-2" controlId="paqueteId">
                  <Form.Label>Paquete turístico</Form.Label>
                  <Form.Select name="paqueteId" value={formulario.paqueteId} onChange={handleChange}>
                    <option value="">-- Seleccione un paquete --</option>
                    {paquetes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.titulo} ({p.cuposDisponibles} cupos)
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                <Form.Group className="mb-2" controlId="fechaViaje">
                  <Form.Label>Fecha de viaje</Form.Label>
                  <Form.Control type="date" name="fechaViaje" value={formulario.fechaViaje} onChange={handleChange} />
                </Form.Group>
                <Form.Group className="mb-3" controlId="cantidadPasajeros">
                  <Form.Label>Cantidad de pasajeros</Form.Label>
                  <Form.Control type="number" min="1" name="cantidadPasajeros" value={formulario.cantidadPasajeros} onChange={handleChange} />
                </Form.Group>
                <Button type="submit" variant="success" className="w-100" disabled={guardando}>
                  {guardando ? 'Procesando...' : 'Reservar'}
                </Button>
              </Form>
            </Card.Body>
          </Card>

          <Card className="shadow-sm">
            <Card.Header as="h5">Cupos por Paquete</Card.Header>
            <Card.Body className="p-0">
              <Table size="sm" className="mb-0">
                <tbody>
                  {paquetes.map((p) => (
                    <tr key={p.id}>
                      <td className="ps-3">{p.titulo}</td>
                      <td className="text-end pe-3">
                        <Badge bg={p.cuposDisponibles > 0 ? 'success' : 'danger'} data-testid={`cupos-${p.id}`}>
                          {p.cuposDisponibles}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Reservas Registradas</Card.Header>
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
                      <th>Pasajero</th>
                      <th>Paquete</th>
                      <th>Fecha</th>
                      <th>Pax</th>
                      <th>Total</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservas.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center text-muted">No hay reservas registradas.</td>
                      </tr>
                    ) : (
                      reservas.map((r) => (
                        <tr key={r.id}>
                          <td>{r.id}</td>
                          <td>{r.cliente?.nombreCompleto}</td>
                          <td>{r.paqueteTuristico?.titulo}</td>
                          <td>{r.fechaViaje}</td>
                          <td>{r.cantidadPasajeros}</td>
                          <td>{formatoCLP(r.totalPagar)}</td>
                          <td>
                            <Badge bg={r.estado === 'CANCELADA' ? 'secondary' : 'success'}>{r.estado}</Badge>
                          </td>
                          <td>
                            {r.estado !== 'CANCELADA' && (
                              <Button variant="outline-warning" size="sm" onClick={() => handleCancelar(r.id)}>
                                Cancelar
                              </Button>
                            )}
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
