import { Alert, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function NoAutorizadoPage() {
  return (
    <section aria-labelledby="titulo-403">
      <Alert variant="danger">
        <h1 id="titulo-403" className="h4">
          Acceso denegado (403)
        </h1>
        <p className="mb-0">Tu perfil no tiene permisos para ver esta sección.</p>
      </Alert>
      <Button as={Link} to="/" variant="secondary">
        Volver al inicio
      </Button>
    </section>
  );
}
