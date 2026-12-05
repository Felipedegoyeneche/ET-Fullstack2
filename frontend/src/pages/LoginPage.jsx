import { useState } from 'react';
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { esValido, validarLogin } from '../utils/validaciones';

const INICIAL = { username: '', password: '' };

export default function LoginPage() {
  const { login, estaAutenticado } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.desde ?? '/';

  const [formulario, setFormulario] = useState(INICIAL);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (estaAutenticado) return <Navigate to={destino} replace />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario((previo) => ({ ...previo, [name]: value }));
    // Al corregir un campo se limpia su mensaje de error
    if (errores[name]) setErrores((previo) => ({ ...previo, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorServidor('');

    // 1) Validación en el cliente: si falla, no se llama a la API
    const nuevosErrores = validarLogin(formulario);
    setErrores(nuevosErrores);
    if (!esValido(nuevosErrores)) return;

    // 2) Validación en el servidor (usuario y contraseña con BCrypt)
    try {
      setEnviando(true);
      await login(formulario.username.trim(), formulario.password);
      navigate(destino, { replace: true });
    } catch (err) {
      setErrorServidor(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Row className="justify-content-center">
      <Col xs={12} sm={10} md={7} lg={5}>
        <Card className="shadow-sm">
          <Card.Header as="h1" className="h4 mb-0">
            Iniciar sesión
          </Card.Header>
          <Card.Body>
            {location.state?.desde && (
              <Alert variant="warning">Debes iniciar sesión para acceder a esa sección.</Alert>
            )}
            {errorServidor && (
              <Alert variant="danger" role="alert">
                {errorServidor}
              </Alert>
            )}
            <Form noValidate onSubmit={handleSubmit} aria-label="Formulario de inicio de sesión">
              <Form.Group className="mb-3" controlId="username">
                <Form.Label>Usuario</Form.Label>
                <Form.Control
                  name="username"
                  value={formulario.username}
                  onChange={handleChange}
                  autoComplete="username"
                  placeholder="Ej: admin"
                  isInvalid={Boolean(errores.username)}
                  autoFocus
                />
                <Form.Control.Feedback type="invalid">{errores.username}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-3" controlId="password">
                <Form.Label>Contraseña</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formulario.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  placeholder="Mínimo 6 caracteres"
                  isInvalid={Boolean(errores.password)}
                />
                <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
              </Form.Group>
              <Button type="submit" className="w-100" disabled={enviando}>
                {enviando ? 'Ingresando...' : 'Ingresar'}
              </Button>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}
