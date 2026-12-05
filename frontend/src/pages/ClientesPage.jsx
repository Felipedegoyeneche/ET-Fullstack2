import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { clienteService, reservaService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import CampoFormulario from '../components/CampoFormulario';
import { esValido, validarCliente } from '../utils/validaciones';

const FORMULARIO_INICIAL = { nombreCompleto: '', email: '', telefono: '', documentoIdentidad: '' };

// CU-02: Registro de Pasajeros — CRUD completo sobre /api/v1/clientes
// /clientes            -> listar + registrar
// /clientes/:id/editar -> actualizar (PUT)
export default function ClientesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const enEdicion = Boolean(id);

  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [errores, setErrores] = useState({});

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

  useEffect(() => {
    setErrores({});
    if (!id) {
      setFormulario(FORMULARIO_INICIAL);
      return;
    }
    clienteService
      .obtenerPorId(id)
      .then(({ nombreCompleto, email, telefono, documentoIdentidad }) =>
        setFormulario({ nombreCompleto, email, telefono, documentoIdentidad })
      )
      .catch((err) => setError(err.message));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((previo) => ({ ...previo, [name]: value }));
    if (errores[name]) setErrores((previo) => ({ ...previo, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setExito('');
    const nuevosErrores = validarCliente(formulario);
    setErrores(nuevosErrores);
    if (!esValido(nuevosErrores)) return;

    const payload = {
      nombreCompleto: formulario.nombreCompleto.trim(),
      email: formulario.email.trim().toLowerCase(),
      telefono: formulario.telefono.replace(/\s/g, ''),
      documentoIdentidad: formulario.documentoIdentidad.trim().toUpperCase(),
    };
    try {
      setGuardando(true);
      setError('');
      if (enEdicion) {
        await clienteService.actualizar(id, payload);
        setExito(`Pasajero #${id} actualizado.`);
        navigate('/clientes');
      } else {
        await clienteService.crear(payload);
        setExito('Pasajero registrado.');
        setFormulario(FORMULARIO_INICIAL);
      }
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (idCliente) => {
    if (!window.confirm(`¿Eliminar al pasajero #${idCliente}?`)) return;
    try {
      setError('');
      setExito('');
      // Un pasajero con reservas no se elimina: dejaría reservas huérfanas en SQLite.
      const reservas = await reservaService.listar();
      if (reservas.some((r) => r.cliente?.id === idCliente)) {
        setError('No se puede eliminar el pasajero: tiene reservas asociadas.');
        return;
      }
      await clienteService.eliminar(idCliente);
      setExito(`Pasajero #${idCliente} eliminado.`);
      if (String(idCliente) === id) navigate('/clientes');
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section aria-labelledby="titulo-clientes">
      <h2 id="titulo-clientes" className="mb-3">
        Registro de Pasajeros
      </h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />
      {exito && (
        <div className="alert alert-success" role="status">
          {exito}
        </div>
      )}

      <Row className="g-4">
        <Col md={5} lg={4}>
          <Card className="shadow-sm" border={enEdicion ? 'primary' : undefined}>
            <Card.Header as="h3" className="h5">
              {enEdicion ? `Editar Pasajero #${id}` : 'Nuevo Pasajero'}
            </Card.Header>
            <Card.Body>
              <Form noValidate onSubmit={handleSubmit} aria-label="Formulario de pasajero">
                <CampoFormulario id="nombreCompleto" label="Nombre completo" value={formulario.nombreCompleto}
                  onChange={handleChange} error={errores.nombreCompleto} placeholder="Ej: Camila Valdés" autoComplete="name" />
                <CampoFormulario id="email" label="Email" type="email" value={formulario.email} onChange={handleChange}
                  error={errores.email} placeholder="correo@ejemplo.cl" autoComplete="email" inputMode="email" />
                <CampoFormulario id="telefono" label="Teléfono" type="tel" value={formulario.telefono} onChange={handleChange}
                  error={errores.telefono} placeholder="+56912345678" autoComplete="tel" ayuda="Celular chileno: +56 9 y 8 dígitos." />
                <CampoFormulario id="documentoIdentidad" label="Documento (RUT / Pasaporte)" value={formulario.documentoIdentidad}
                  onChange={handleChange} error={errores.documentoIdentidad} placeholder="12.345.678-5" autoComplete="off"
                  ayuda="RUT con guion y dígito verificador, o pasaporte." className="mb-3" />
                <div className="d-grid gap-2">
                  <Button type="submit" variant={enEdicion ? 'primary' : 'success'} disabled={guardando}>
                    {guardando ? 'Guardando...' : enEdicion ? 'Guardar cambios' : 'Registrar Pasajero'}
                  </Button>
                  {enEdicion && (
                    <Button variant="outline-secondary" onClick={() => navigate('/clientes')}>
                      Cancelar edición
                    </Button>
                  )}
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={7} lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h3" className="h5">
              Pasajeros Registrados
            </Card.Header>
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
                        <tr key={c.id} className={String(c.id) === id ? 'table-primary' : undefined}>
                          <td>{c.id}</td>
                          <td>{c.nombreCompleto}</td>
                          <td>{c.email}</td>
                          <td>{c.telefono}</td>
                          <td>{c.documentoIdentidad}</td>
                          <td className="text-nowrap">
                            <Button variant="outline-primary" size="sm" className="me-1"
                              onClick={() => navigate(`/clientes/${c.id}/editar`)}>
                              Editar
                            </Button>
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
    </section>
  );
}
