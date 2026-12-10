import { Form } from 'react-bootstrap';

// Campo de formulario accesible: <label> asociado por controlId (htmlFor/id),
// estado inválido de Bootstrap (isInvalid) y mensaje de error bajo el input.
//  - select: renderiza <Form.Select> con las <option> recibidas como children
//  - textarea: renderiza <Form.Control as="textarea">
export default function CampoFormulario({ id, label, error, ayuda, select, textarea, className = 'mb-2', children, ...props }) {
  const comunes = { name: id, isInvalid: Boolean(error), 'aria-describedby': ayuda ? `${id}-ayuda` : undefined, ...props };

  return (
    <Form.Group className={className} controlId={id}>
      <Form.Label>{label}</Form.Label>
      {select ? (
        <Form.Select {...comunes}>{children}</Form.Select>
      ) : (
        <Form.Control {...comunes} {...(textarea ? { as: 'textarea', rows: 2 } : {})} />
      )}
      {ayuda && !error && (
        <Form.Text id={`${id}-ayuda`} muted>
          {ayuda}
        </Form.Text>
      )}
      <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
    </Form.Group>
  );
}
