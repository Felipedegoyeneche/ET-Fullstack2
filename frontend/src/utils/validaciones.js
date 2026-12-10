// Reglas de validación de formularios en JavaScript (antes de llamar a la API).
// Cada función recibe los valores del formulario y devuelve un objeto
// { campo: 'mensaje de error' }. Si el objeto está vacío, el formulario es válido.

export const USUARIO_REGEX = /^[a-zA-Z0-9._-]{3,30}$/;

export function validarLogin({ username, password }) {
  const errores = {};
  const usuario = username.trim();

  if (!usuario) {
    errores.username = 'Ingresa tu nombre de usuario.';
  } else if (!USUARIO_REGEX.test(usuario)) {
    errores.username = 'Entre 3 y 30 caracteres: letras, números, punto, guion o guion bajo.';
  }

  if (!password) {
    errores.password = 'Ingresa tu contraseña.';
  } else if (password.length < 6) {
    errores.password = 'La contraseña debe tener al menos 6 caracteres.';
  }

  return errores;
}

export const esValido = (errores) => Object.keys(errores).length === 0;

// ---------------------------------------------------------------------------
// Reglas reutilizables
// ---------------------------------------------------------------------------
const SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Celular chileno: +56 9 seguido de 8 dígitos (se aceptan espacios)
export const TELEFONO_REGEX = /^\+?56\s?9\s?\d{4}\s?\d{4}$/;
const PASAPORTE_REGEX = /^[A-Za-z0-9]{6,12}$/;
const URL_REGEX = /^https?:\/\/[^\s]+\.[^\s]+$/;

const vacio = (valor) => valor === undefined || valor === null || String(valor).trim() === '';
const esEntero = (valor) => /^-?\d+$/.test(String(valor).trim());

// Calcula el dígito verificador de un RUT chileno con el algoritmo módulo 11
export function calcularDvRut(cuerpo) {
  let suma = 0;
  let multiplicador = 2;
  for (const digito of String(cuerpo).split('').reverse()) {
    suma += Number(digito) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return '0';
  if (resto === 10) return 'K';
  return String(resto);
}

// Acepta 12.345.678-5 o 12345678-5; el dígito verificador debe calzar
export function esRutValido(rut) {
  const limpio = String(rut).replace(/\./g, '').trim().toUpperCase();
  const coincide = limpio.match(/^(\d{7,8})-([\dK])$/);
  return Boolean(coincide) && calcularDvRut(coincide[1]) === coincide[2];
}

// Fecha de hoy en formato YYYY-MM-DD (zona horaria local)
export const hoyISO = () => {
  const ahora = new Date();
  ahora.setMinutes(ahora.getMinutes() - ahora.getTimezoneOffset());
  return ahora.toISOString().slice(0, 10);
};

// ---------------------------------------------------------------------------
// CU-01 Destinos
// ---------------------------------------------------------------------------
export function validarDestino({ ciudad, pais, descripcion, imagenUrl }) {
  const errores = {};
  if (vacio(ciudad)) errores.ciudad = 'La ciudad es obligatoria.';
  else if (ciudad.trim().length < 2 || !SOLO_LETRAS.test(ciudad.trim()))
    errores.ciudad = 'Usa al menos 2 letras (sin números ni símbolos).';

  if (vacio(pais)) errores.pais = 'El país es obligatorio.';
  else if (!SOLO_LETRAS.test(pais.trim())) errores.pais = 'El país solo puede contener letras.';

  if (vacio(descripcion)) errores.descripcion = 'La descripción es obligatoria.';
  else if (descripcion.trim().length < 10) errores.descripcion = 'Describe el destino con al menos 10 caracteres.';
  else if (descripcion.trim().length > 255) errores.descripcion = 'Máximo 255 caracteres.';

  if (!vacio(imagenUrl) && !URL_REGEX.test(imagenUrl.trim()))
    errores.imagenUrl = 'Debe ser una URL que comience con http:// o https://';
  return errores;
}

// ---------------------------------------------------------------------------
// CU-02 Pasajeros
// ---------------------------------------------------------------------------
export function validarCliente({ nombreCompleto, email, telefono, documentoIdentidad }) {
  const errores = {};
  const nombre = (nombreCompleto ?? '').trim();
  if (!nombre) errores.nombreCompleto = 'El nombre completo es obligatorio.';
  else if (!SOLO_LETRAS.test(nombre) || nombre.split(/\s+/).length < 2)
    errores.nombreCompleto = 'Ingresa nombre y apellido, solo con letras.';

  if (vacio(email)) errores.email = 'El email es obligatorio.';
  else if (!EMAIL_REGEX.test(email.trim())) errores.email = 'Formato de email inválido (ej: nombre@correo.cl).';

  if (vacio(telefono)) errores.telefono = 'El teléfono es obligatorio.';
  else if (!TELEFONO_REGEX.test(telefono.trim())) errores.telefono = 'Usa el formato +56912345678.';

  const documento = (documentoIdentidad ?? '').trim();
  if (!documento) errores.documentoIdentidad = 'El RUT o pasaporte es obligatorio.';
  else if (documento.includes('-')) {
    if (!esRutValido(documento)) errores.documentoIdentidad = 'RUT inválido: revisa el dígito verificador.';
  } else if (!PASAPORTE_REGEX.test(documento)) {
    errores.documentoIdentidad = 'Ingresa un RUT con guion (12.345.678-5) o un pasaporte de 6 a 12 caracteres.';
  }
  return errores;
}

// ---------------------------------------------------------------------------
// CU-03 Paquetes
// ---------------------------------------------------------------------------
export function validarPaquete({ titulo, destinoId, dias, precioPorPersona, cuposDisponibles }) {
  const errores = {};
  if (vacio(titulo)) errores.titulo = 'El título es obligatorio.';
  else if (titulo.trim().length < 5) errores.titulo = 'El título debe tener al menos 5 caracteres.';

  if (vacio(destinoId)) errores.destinoId = 'Selecciona un destino.';

  if (vacio(dias)) errores.dias = 'Indica los días.';
  else if (!esEntero(dias) || Number(dias) < 1 || Number(dias) > 60) errores.dias = 'Entre 1 y 60 días.';

  if (vacio(cuposDisponibles)) errores.cuposDisponibles = 'Indica los cupos.';
  else if (!esEntero(cuposDisponibles) || Number(cuposDisponibles) < 0 || Number(cuposDisponibles) > 500)
    errores.cuposDisponibles = 'Número entero entre 0 y 500.';

  if (vacio(precioPorPersona)) errores.precioPorPersona = 'Indica la tarifa.';
  else if (Number.isNaN(Number(precioPorPersona)) || Number(precioPorPersona) < 1000)
    errores.precioPorPersona = 'La tarifa mínima es $1.000.';
  return errores;
}

// ---------------------------------------------------------------------------
// CU-04 Reservas (recibe el paquete elegido para comparar con sus cupos)
// ---------------------------------------------------------------------------
export function validarReserva({ clienteId, paqueteId, fechaViaje, cantidadPasajeros }, paquete) {
  const errores = {};
  if (vacio(clienteId)) errores.clienteId = 'Selecciona un pasajero.';
  if (vacio(paqueteId)) errores.paqueteId = 'Selecciona un paquete.';

  if (vacio(fechaViaje)) errores.fechaViaje = 'Selecciona la fecha de viaje.';
  else if (fechaViaje < hoyISO()) errores.fechaViaje = 'La fecha no puede ser anterior a hoy.';

  if (vacio(cantidadPasajeros)) errores.cantidadPasajeros = 'Indica la cantidad de pasajeros.';
  else if (!esEntero(cantidadPasajeros) || Number(cantidadPasajeros) < 1)
    errores.cantidadPasajeros = 'Debe ser un número entero mayor o igual a 1.';
  else if (paquete && Number(cantidadPasajeros) > paquete.cuposDisponibles)
    errores.cantidadPasajeros = `Solo quedan ${paquete.cuposDisponibles} cupos en este paquete.`;
  return errores;
}
