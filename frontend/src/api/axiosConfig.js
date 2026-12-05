import axios from 'axios';

// Cambiar según proyecto:
// 8081 -> Nómada Austral
// 8082 -> AndesDrive
// 8083 -> Pulso Urbano Gym
const PUERTO_BACKEND = 8081;

const apiClient = axios.create({
  baseURL: `http://localhost:${PUERTO_BACKEND}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Clave de localStorage donde AuthContext guarda { token, username, rol }
export const CLAVE_SESION = 'nomada_sesion';
// Evento que avisa a AuthContext que el backend rechazó el token (401)
export const EVENTO_SESION_EXPIRADA = 'nomada:sesion-expirada';

// Interceptor de petición: agrega "Authorization: Bearer <token>" si hay sesión
apiClient.interceptors.request.use((config) => {
  try {
    const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION));
    if (sesion?.token) config.headers.Authorization = `Bearer ${sesion.token}`;
  } catch {
    // sesión corrupta en localStorage: se envía la petición sin token
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    const esLogin = error.config?.url?.includes('/auth/login');

    // Token vencido o inválido: se cierra la sesión en React
    if (error.response?.status === 401 && !esLogin) {
      localStorage.removeItem(CLAVE_SESION);
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    }

    // Sin respuesta = el backend no está corriendo (o el puerto no coincide)
    let mensajeLegible = error.response
      ? `Error del servidor (HTTP ${error.response.status}).`
      : `No se pudo conectar con el backend en el puerto ${PUERTO_BACKEND}. Verifica que el servidor Spring Boot esté corriendo.`;

    if (data) {
      if (data.detalles) {
        // Errores de @Valid (MethodArgumentNotValidException)
        mensajeLegible = Object.entries(data.detalles)
          .map(([campo, msg]) => `${campo}: ${msg}`)
          .join(' | ');
      } else if (data.mensaje) {
        // Errores de regla de negocio (RuntimeException)
        mensajeLegible = data.mensaje;
      }
    }

    return Promise.reject(new Error(mensajeLegible));
  }
);

export default apiClient;