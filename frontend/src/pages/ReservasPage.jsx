import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { clienteService, paqueteService, reservaService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import CampoFormulario from '../components/CampoFormulario';
import { aNumero, aReferencia, formatoCLP } from '../utils/formulario';
import { esValido, hoyISO, validarReserva } from '../utils/validaciones';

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
  const [errores, setErrores] = useState({});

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
    const { name, value } = e.target;
    setFormulario((previo) => ({ ...previo, [name]: value }));
    if (errores[name]) setErrores((previo) => ({ ...previo, [name]: undefined }));
  };

  // Paquete seleccionado: se usa para validar en el cliente que alcancen los cupos
  const paqueteElegido = paquetes.find((p) => String(p.id) === formulario.paqueteId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nuevosErrores = validarReserva(formulario, paqueteElegido);
    setErrores(nuevosErrores);
    if (!esValido(nuevosErrores)) return;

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
              <Form noValidate onSubmit={handleSubmit} aria-label="Formulario de reserva">
                <CampoFormulario id="clienteId" label="Pasajero" select value={formulario.clienteId}
                  onChange={handleChange} error={errores.clienteId}>
                  <option value="">-- Seleccione un pasajero --</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombreCompleto}
                    </option>
                  ))}
                </CampoFormulario>
                <CampoFormulario id="paqueteId" label="Paquete turístico" select value={formulario.paqueteId}
                  onChange={handleChange} error={errores.paqueteId}>
                  <option value="">-- Seleccione un paquete --</option>
                  {paquetes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.titulo} ({p.cuposDisponibles} cupos)
                    </option>
                  ))}
                </CampoFormulario>
                <CampoFormulario id="fechaViaje" label="Fecha de viaje" type="date" min={hoyISO()}
                  value={formulario.fechaViaje} onChange={handleChange} error={errores.fechaViaje} autoComplete="off" />
                <CampoFormulario id="cantidadPasajeros" label="Cantidad de pasajeros" type="number" min="1"
                  max={paqueteElegido?.cuposDisponibles} value={formulario.cantidadPasajeros} onChange={handleChange}
                  error={errores.cantidadPasajeros} inputMode="numeric" className="mb-3"
                  ayuda={paqueteElegido ? `Cupos disponibles: ${paqueteElegido.cuposDisponibles}` : undefined} />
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
