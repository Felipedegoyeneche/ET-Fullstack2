import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { destinoService, paqueteService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import CampoFormulario from '../components/CampoFormulario';
import { esValido, validarDestino } from '../utils/validaciones';

const FORMULARIO_INICIAL = { ciudad: '', pais: '', descripcion: '', imagenUrl: '' };

// CU-01: Gestión de Destinos — CRUD completo sobre /api/v1/destinos
// /destinos            -> listar + crear
// /destinos/:id/editar -> el mismo formulario precargado para actualizar (PUT)
export default function DestinosPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const enEdicion = Boolean(id);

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

  // Cada vez que cambia el :id de la URL se precarga el destino (o se limpia el formulario)
  useEffect(() => {
    setErrores({});
    if (!id) {
      setFormulario(FORMULARIO_INICIAL);
      return;
    }
    destinoService
      .obtenerPorId(id)
      .then((d) => setFormulario({ ciudad: d.ciudad, pais: d.pais, descripcion: d.descripcion, imagenUrl: d.imagenUrl ?? '' }))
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
    const nuevosErrores = validarDestino(formulario);
    setErrores(nuevosErrores);
    if (!esValido(nuevosErrores)) return;

    const payload = {
      ciudad: formulario.ciudad.trim(),
      pais: formulario.pais.trim(),
      descripcion: formulario.descripcion.trim(),
      imagenUrl: formulario.imagenUrl.trim() || null,
    };
    try {
      setGuardando(true);
      setError('');
      if (enEdicion) {
        await destinoService.actualizar(id, payload);
        setExito(`Destino #${id} actualizado.`);
        navigate('/destinos');
      } else {
        await destinoService.crear(payload);
        setExito('Destino creado.');
        setFormulario(FORMULARIO_INICIAL);
      }
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (idDestino) => {
    if (!window.confirm(`¿Eliminar el destino #${idDestino}?`)) return;
    try {
      setError('');
      setExito('');
      // El backend (SQLite) no bloquea el borrado de un destino con paquetes y deja
      // paquetes huérfanos que rompen GET /paquetes. Se valida antes de eliminar.
      const paquetes = await paqueteService.listar();
      if (paquetes.some((p) => p.destino?.id === idDestino)) {
        setError('No se puede eliminar el destino: tiene paquetes turísticos asociados.');
        return;
      }
      await destinoService.eliminar(idDestino);
      setExito(`Destino #${idDestino} eliminado.`);
      if (String(idDestino) === id) navigate('/destinos');
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section aria-labelledby="titulo-destinos">
      <h2 id="titulo-destinos" className="mb-3">
        Gestión de Destinos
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
              {enEdicion ? `Editar Destino #${id}` : 'Nuevo Destino'}
            </Card.Header>
            <Card.Body>
              <Form noValidate onSubmit={handleSubmit} aria-label="Formulario de destino">
                <CampoFormulario id="ciudad" label="Ciudad" value={formulario.ciudad} onChange={handleChange}
                  error={errores.ciudad} placeholder="Ej: Puerto Natales" autoComplete="address-level2" />
                <CampoFormulario id="pais" label="País" value={formulario.pais} onChange={handleChange}
                  error={errores.pais} placeholder="Ej: Chile" autoComplete="country-name" list="sugerencias-pais" />
                <datalist id="sugerencias-pais">
                  {['Chile', 'Argentina', 'Perú', 'Bolivia', 'Uruguay'].map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
                <CampoFormulario id="descripcion" label="Descripción" textarea value={formulario.descripcion}
                  onChange={handleChange} error={errores.descripcion} placeholder="Qué hace especial a este destino"
                  ayuda="Entre 10 y 255 caracteres." autoComplete="off" />
                <CampoFormulario id="imagenUrl" label="URL de imagen (opcional)" type="url" value={formulario.imagenUrl}
                  onChange={handleChange} error={errores.imagenUrl} placeholder="https://..." autoComplete="url" className="mb-3" />
                <div className="d-grid gap-2">
                  <Button type="submit" variant={enEdicion ? 'primary' : 'success'} disabled={guardando}>
                    {guardando ? 'Guardando...' : enEdicion ? 'Guardar cambios' : 'Guardar Destino'}
                  </Button>
                  {enEdicion && (
                    <Button variant="outline-secondary" onClick={() => navigate('/destinos')}>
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
              Destinos Registrados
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
                        <tr key={d.id} className={String(d.id) === id ? 'table-primary' : undefined}>
                          <td>{d.id}</td>
                          <td>{d.ciudad}</td>
                          <td>{d.pais}</td>
                          <td>{d.descripcion}</td>
                          <td className="text-nowrap">
                            <Button variant="outline-primary" size="sm" className="me-1"
                              onClick={() => navigate(`/destinos/${d.id}/editar`)}>
                              Editar
                            </Button>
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
    </section>
  );
}
