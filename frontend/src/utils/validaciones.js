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
