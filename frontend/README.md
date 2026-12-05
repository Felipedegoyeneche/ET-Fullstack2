# Nómada Austral — Agencia de Turismo

Formativa N°3 — Fullstack Arcade Edition. Frontend React + Vite que consume el backend **spring-nomada-austral** (Spring Boot + SQLite, puerto **8081**).

## Integrantes

- Felipe de Goyeneche
- Maximiliano Masferrer
- Rodrigo Zuñiga

**Proyecto asignado:** Nómada Austral (`spring-nomada-austral`, puerto 8081)

## Ejecución

`npm run dev` **levanta el backend automáticamente** desde `../backend` (repo `spring-nomada-austral`): si no está compilado lo compila con Maven la primera vez, espera a que responda y luego abre Vite. Al cerrar con Ctrl+C se detienen ambos. Si el backend ya estaba corriendo, no lo vuelve a iniciar ni a compilar, y al cerrar con Ctrl+C lo deja encendido. Swagger: http://localhost:8081/swagger-ui/index.html

En esta carpeta:
   ```bash
   npm install
   npm run dev       # backend + frontend en http://localhost:5173
   npm run build     # compila backend (.jar) y frontend (dist/) y luego inicia la app
   npm run compilar  # solo compila backend + frontend, sin iniciar nada
   npm run preview   # backend + build de producción en http://localhost:5173
   npm test          # 4 suites Vitest
   ```

Desde la carpeta del backend también funciona: `../backend/iniciar.sh [dev|build|preview|compilar]` hace lo mismo. Con cualquiera de los dos, si el backend (8081) o el frontend (5173) ya están corriendo, no se vuelven a iniciar, y Ctrl+C detiene solo lo que se inició en esa terminal.

Los scripts están en `scripts/dev.mjs`. Requisitos: Node, Maven (comando `mvn` disponible en la terminal) y JDK 17, 21 o 25. Si la carpeta `../backend` no existe (por ejemplo, al abrir solo el ZIP del frontend), se ejecuta solo Vite y el backend hay que levantarlo a mano. Para usar solo el frontend: `npm run dev:solo-front` o `npm run build:solo-front`.

> `vite.config.js` fija el puerto 5173 (`strictPort: true`); cierra cualquier otro `npm run dev` antes de levantar este.

## Casos de uso

| CU | Módulo | Ruta | Vista | Endpoints |
|---|---|---|---|---|
| CU-01 | Gestión de Destinos | `/destinos` | `DestinosPage.jsx` | GET/POST/DELETE `/api/v1/destinos` |
| CU-02 | Registro de Pasajeros | `/clientes` | `ClientesPage.jsx` | GET/POST/DELETE `/api/v1/clientes` |
| CU-03 | Paquetes Turísticos | `/paquetes` | `PaquetesPage.jsx` | GET/POST `/api/v1/paquetes` (`destino: { id }`) |
| CU-04 | Reservas y Cupos | `/reservas` | `ReservasPage.jsx` | GET/POST `/api/v1/reservas`, PATCH `/reservas/{id}/cancelar` |

## Estructura

```
src/
├── api/
│   ├── axiosConfig.js      # Instancia Axios centralizada (baseURL + interceptor de errores 400)
│   └── entidadService.js   # crearServicioCrud(recurso) + servicios de cada entidad
├── components/
│   ├── AlertaError.jsx     # <Alert variant="danger" role="alert"> para errores del backend
│   └── NavbarApp.jsx       # Menú con NavLink (navegación SPA sin recarga)
├── pages/                  # Una vista por caso de uso + InicioPage
├── tests/                  # 1 archivo .test.jsx por caso de uso (Vitest + Testing Library)
├── utils/formulario.js     # aNumero, aReferencia ({ id }), formatoCLP
├── App.jsx                 # BrowserRouter + Routes
└── main.jsx
```

## Decisiones técnicas

- **Axios centralizado:** todas las llamadas pasan por `apiClient` (`src/api/axiosConfig.js`). Su interceptor transforma la respuesta 400 del `GlobalExceptionHandler` en un `Error` legible: `mensaje` (regla de negocio) o `detalles` (validación `@Valid`).
- **Relaciones @ManyToOne:** los formularios envían el objeto anidado (`{ id: Number(...) }`), nunca un id suelto. Si el `<Form.Select>` está vacío se envía `null` para que el backend responda su mensaje de validación (y no buscar el id 0).
- **Regla transaccional (CU-04):** después de crear o cancelar se recargan la lista de transacciones **y** la entidad afectada (cupos / estado), así el cambio se ve al instante. Si el backend rechaza la operación, el formulario se conserva para corregirlo.
- **Protección de datos:** el backend usa SQLite sin llaves foráneas activas. Si se elimina un registro padre que todavía tiene hijos, quedan registros huérfanos y el listado de los hijos empieza a responder 400 de forma permanente. Por eso la interfaz **bloquea eliminar destinos con paquetes y pasajeros con reservas** y muestra una alerta.

## Tests (Vitest + Testing Library)

`npm test` ejecuta 4 suites, una por caso de uso, en `src/tests/`. Cada suite usa `vi.mock('../api/entidadService')`: reemplaza los servicios por funciones simuladas (`vi.fn()`), así que no hay HTTP real y los tests son rápidos y deterministas. Se verifica:

- render de los datos simulados,
- el payload exacto enviado (incluido el objeto anidado `{ id }`),
- la alerta `role="alert"` cuando el servicio rechaza la operación (simula el 400),
- la recarga después de crear, eliminar, cambiar de estado o cancelar.

Los tests prueban el frontend. La regla de negocio real se demuestra en vivo contra el backend (hitos 3 y 4).

## Guion de demostración para el video

| Hito | Qué mostrar |
|---|---|
| 1 — Arquitectura SPA | Carpetas `api/`, `components/`, `pages/`, `tests/`. `App.jsx` (Routes) y `NavbarApp.jsx` (NavLink). En cualquier página: `useState` (lista, cargando, error, formulario) y `useEffect(() => cargarDatos(), [])`. Navegar por el menú: la página no se recarga. |
| 2 — Axios | `axiosConfig.js` (baseURL e interceptor) y `entidadService.js` (`crearServicioCrud`). En CU-03, el `payload` con el objeto anidado. Mostrar el request en DevTools → Network. |
| 3 — Regla de negocio | En **Reservas**, elegir *Matías Rojas* + *Circuito W Torres del Paine* (10 cupos), 2 pasajeros → **Reservar**. El panel *Cupos por Paquete* baja de 10 a 8 y aparece el total. Luego **Cancelar** esa reserva: los cupos vuelven a 10. |
| 4 — Error HTTP 400 | En **Reservas**, el mismo paquete con **99 pasajeros** → alerta roja `Cupos insuficientes. Disponibles: 10`. Otro caso: en **Paquetes**, guardar sin elegir destino → `destino: Debe asociar un destino válido`. |
| 5 — Vitest | `npm test` → 4 archivos en verde. Abrir un test y explicar `vi.mock`, `mockResolvedValueOnce` y `mockRejectedValueOnce`. |
