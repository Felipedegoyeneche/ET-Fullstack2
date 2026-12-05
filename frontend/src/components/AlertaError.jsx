import { useEffect, useRef } from 'react';
import { Alert } from 'react-bootstrap';

export default function AlertaError({ mensaje, onClose }) {
  const alertaRef = useRef(null);

  // Lleva la alerta a la vista: en pantallas angostas el formulario queda más abajo
  useEffect(() => {
    if (mensaje) alertaRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }, [mensaje]);

  if (!mensaje) return null;

  return (
    <Alert ref={alertaRef} variant="danger" dismissible onClose={onClose} role="alert">
      <strong>Atención:</strong> {mensaje}
    </Alert>
  );
}
