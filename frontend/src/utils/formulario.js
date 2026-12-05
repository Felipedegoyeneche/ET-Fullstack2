// Helpers para construir los payloads JSON que espera Spring Boot.

// Convierte el valor de un input a número. Un campo vacío se envía como null
// para que el backend responda con su mensaje de validación (@NotNull).
export const aNumero = (valor) =>
  valor === '' || valor === null || valor === undefined ? null : Number(valor);

// Relación @ManyToOne: Spring exige un objeto anidado { id }, nunca un id suelto.
// Si no se seleccionó nada se envía null (evita el error Number('') === 0).
export const aReferencia = (id) => (id ? { id: Number(id) } : null);

export const formatoCLP = (monto) =>
  monto === null || monto === undefined
    ? '-'
    : new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0,
      }).format(monto);
