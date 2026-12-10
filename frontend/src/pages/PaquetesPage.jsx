import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { destinoService, paqueteService, reservaService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import CampoFormulario from '../components/CampoFormulario';
import { aNumero, aReferencia, formatoCLP } from '../utils/formulario';
import { esValido, validarPaquete } from '../utils/validaciones';

const FORMULARIO_INICIAL = { titulo: '', dias: '', precioPorPersona: '', cuposDisponibles: '', destinoId: '' };

// CU-03: Paquetes Turísticos — CRUD completo sobre /api/v1/paquetes (relación @ManyToOne con Destino)
// /paquetes            -> listar + crear
// /paquetes/:id/editar -> actualizar (PUT)
export default function PaquetesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const enEdicion = Boolean(id);

  const [paquetes, setPaquetes] = useState([]);
  const [destinos, setDestinos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [errores, setErrores] = useState({});

  const cargarDatos = async () => {
    try {
      setCargando(true);
      // Se cargan en paralelo los paquetes y los destinos para el <Form.Select>
      const [listaPaquetes, listaDestinos] = await Promise.all([paqueteService.listar(), destinoService.listar()]);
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

  useEffect(() => {
    setErrores({});
    if (!id) {
      setFormulario(FORMULARIO_INICIAL);
      return;
    }
    paqueteService
      .obtenerPorId(id)
      .then((p) =>
        setFormulario({
          titulo: p.titulo,
          dias: String(p.dias),
          precioPorPersona: String(p.precioPorPersona),
          cuposDisponibles: String(p.cuposDisponibles),
          destinoId: p.destino ? String(p.destino.id) : '',
        })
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
    const nuevosErrores = validarPaquete(formulario);
    setErrores(nuevosErrores);
    if (!esValido(nuevosErrores)) return;

    // Payload con objeto anidado: destino: { id } (nunca destinoId suelto)
    const payload = {
      titulo: formulario.titulo.trim(),
      dias: aNumero(formulario.dias),
      precioPorPersona: aNumero(formulario.precioPorPersona),
      cuposDisponibles: aNumero(formulario.cuposDisponibles),
      destino: aReferencia(formulario.destinoId),
    };
    try {
      setGuardando(true);
      setError('');
      if (enEdicion) {
        await paqueteService.actualizar(id, payload);
        setExito(`Paquete #${id} actualizado.`);
        navigate('/paquetes');
      } else {
        await paqueteService.crear(payload);
        setExito('Paquete creado.');
        setFormulario(FORMULARIO_INICIAL);
      }
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (idPaquete) => {
    if (!window.confirm(`¿Eliminar el paquete #${idPaquete}?`)) return;
    try {
      setError('');
      setExito('');
      // Un paquete con reservas no se elimina: dejaría reservas huérfanas en SQLite.
      const reservas = await reservaService.listar();
      if (reservas.some((r) => r.paqueteTuristico?.id === idPaquete)) {
        setError('No se puede eliminar el paquete: tiene reservas asociadas.');
        return;
      }
      await paqueteService.eliminar(idPaquete);
      setExito(`Paquete #${idPaquete} eliminado.`);
      if (String(idPaquete) === id) navigate('/paquetes');
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section aria-labelledby="titulo-paquetes">
      <h2 id="titulo-paquetes" className="mb-3">
        Paquetes Turísticos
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
              {enEdicion ? `Editar Paquete #${id}` : 'Nuevo Paquete'}
            </Card.Header>
            <Card.Body>
              <Form noValidate onSubmit={handleSubmit} aria-label="Formulario de paquete">
                <CampoFormulario id="titulo" label="Título" value={formulario.titulo} onChange={handleChange}
                  error={errores.titulo} placeholder="Ej: Circuito W" autoComplete="off" />
                <CampoFormulario id="destinoId" label="Destino" select value={formulario.destinoId} onChange={handleChange}
                  error={errores.destinoId}>
                  <option value="">-- Seleccione un destino --</option>
                  {destinos.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.ciudad}, {d.pais}
                    </option>
                  ))}
                </CampoFormulario>
                <Row>
                  <Col xs={6}>
                    <CampoFormulario id="dias" label="Días" type="number" min="1" max="60" value={formulario.dias}
                      onChange={handleChange} error={errores.dias} placeholder="5" inputMode="numeric" />
                  </Col>
                  <Col xs={6}>
                    <CampoFormulario id="cuposDisponibles" label="Cupos" type="number" min="0" max="500"
                      value={formulario.cuposDisponibles} onChange={handleChange} error={errores.cuposDisponibles}
                      placeholder="10" inputMode="numeric" />
                  </Col>
                </Row>
                <CampoFormulario id="precioPorPersona" label="Tarifa por persona (CLP)" type="number" min="1000" step="1000"
                  value={formulario.precioPorPersona} onChange={handleChange} error={errores.precioPorPersona}
                  placeholder="520000" ayuda="Mínimo $1.000." inputMode="numeric" className="mb-3" />
                <div className="d-grid gap-2">
                  <Button type="submit" variant={enEdicion ? 'primary' : 'success'} disabled={guardando}>
                    {guardando ? 'Guardando...' : enEdicion ? 'Guardar cambios' : 'Crear Paquete'}
                  </Button>
                  {enEdicion && (
                    <Button variant="outline-secondary" onClick={() => navigate('/paquetes')}>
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
              Catálogo de Paquetes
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
                      <th>Título</th>
                      <th>Destino</th>
                      <th>Días</th>
                      <th>Tarifa</th>
                      <th>Cupos</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paquetes.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center text-muted">No hay paquetes registrados.</td>
                      </tr>
                    ) : (
                      paquetes.map((p) => (
                        <tr key={p.id} className={String(p.id) === id ? 'table-primary' : undefined}>
                          <td>{p.id}</td>
                          <td>{p.titulo}</td>
                          <td>{p.destino?.ciudad}</td>
                          <td>{p.dias}</td>
                          <td>{formatoCLP(p.precioPorPersona)}</td>
                          <td>
                            <Badge bg={p.cuposDisponibles > 0 ? 'success' : 'danger'}>{p.cuposDisponibles}</Badge>
                          </td>
                          <td className="text-nowrap">
                            <Button variant="outline-primary" size="sm" className="me-1"
                              onClick={() => navigate(`/paquetes/${p.id}/editar`)}>
                              Editar
                            </Button>
                            <Button variant="outline-danger" size="sm" onClick={() => handleEliminar(p.id)}>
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
