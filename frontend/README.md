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
   npm test          # 41 pruebas unitarias con Jest (detalle por test)
   npm run test:coverage  # pruebas + reporte de cobertura
   ```

Desde la carpeta del backend también funciona: `../backend/iniciar.sh [dev|build|preview|compilar]` hace lo mismo. Con cualquiera de los dos, si el backend (8081) o el frontend (5173) ya están corriendo, no se vuelven a iniciar, y Ctrl+C detiene solo lo que se inició en esa terminal.

Los scripts están en `scripts/dev.mjs`. Requisitos: Node, Maven (comando `mvn` disponible en la terminal) y JDK 17, 21 o 25. Si la carpeta `../backend` no existe (por ejemplo, al abrir solo el ZIP del frontend), se ejecuta solo Vite y el backend hay que levantarlo a mano. Para usar solo el frontend: `npm run dev:solo-front` o `npm run build:solo-front`.

> `vite.config.js` fija el puerto 5173 (`strictPort: true`); cierra cualquier otro `npm run dev` antes de levantar este.

## Casos de uso

| CU | Módulo | Rutas | Vista | Endpoints | Rol |
|---|---|---|---|---|---|
| — | Login | `/login` | `LoginPage.jsx` | POST `/api/v1/auth/login` | Público |
| CU-01 | Gestión de Destinos | `/destinos`, `/destinos/:id/editar` | `DestinosPage.jsx` | GET/POST/PUT/DELETE `/api/v1/destinos` | ADMIN |
| CU-02 | Registro de Pasajeros | `/clientes`, `/clientes/:id/editar` | `ClientesPage.jsx` | GET/POST/PUT/DELETE `/api/v1/clientes` | ADMIN |
| CU-03 | Paquetes Turísticos | `/paquetes`, `/paquetes/:id/editar` | `PaquetesPage.jsx` | GET/POST/PUT/DELETE `/api/v1/paquetes` (`destino: { id }`) | ADMIN |
| CU-04 | Reservas y Cupos | `/reservas` | `ReservasPage.jsx` | GET/POST `/api/v1/reservas`, PATCH `/reservas/{id}/cancelar` | ADMIN y CLIENTE |

## Estructura

```
src/
├── api/
│   ├── axiosConfig.js      # Instancia Axios: baseURL, token Bearer (request) y errores 400/401 (response)
│   ├── authService.js      # POST /auth/login
│   └── entidadService.js   # crearServicioCrud(recurso) + servicios de cada entidad
├── components/
│   ├── AlertaError.jsx     # <Alert variant="danger" role="alert"> para errores del backend
│   ├── CampoFormulario.jsx # <label> + input + isInvalid + Form.Control.Feedback
│   ├── NavbarApp.jsx       # Menú con NavLink filtrado por rol y cierre de sesión
│   └── RutaProtegida.jsx   # Redirige a /login sin sesión y a /no-autorizado sin rol
├── context/AuthContext.jsx # Estado global de sesión (useState + localStorage)
├── pages/                  # Una vista por caso de uso + Inicio, Login y 403
├── tests/                  # Pruebas Jest + Testing Library (setup.js y utils/)
├── utils/
│   ├── formulario.js       # aNumero, aReferencia ({ id }), formatoCLP
│   └── validaciones.js     # Reglas de validación JS de cada formulario
├── App.jsx                 # AuthProvider + BrowserRouter + Routes
└── main.jsx
```

## Decisiones técnicas

- **Axios centralizado:** todas las llamadas pasan por `apiClient` (`src/api/axiosConfig.js`). El interceptor de petición agrega `Authorization: Bearer <token>`; el de respuesta transforma los errores del backend en un `Error` legible (`mensaje` o `detalles` de `@Valid`) y, ante un 401, cierra la sesión.
- **Validación en dos capas:** cada formulario se valida en JavaScript (`utils/validaciones.js`) antes de llamar a la API; el backend vuelve a validar con `@Valid`.
- **Relaciones @ManyToOne:** los formularios envían el objeto anidado (`{ id: Number(...) }`), nunca un id suelto.
- **Regla transaccional (CU-04):** después de crear o cancelar se recargan reservas **y** paquetes, así los cupos se ven al instante.
- **Protección de datos:** SQLite no tiene llaves foráneas activas, por lo que la interfaz **bloquea eliminar destinos con paquetes, paquetes con reservas y pasajeros con reservas**.

## Tests (Jest + Testing Library)

`npm test` ejecuta **41 pruebas** en 7 archivos de `src/tests/`. Configuración: `jest.config.js` (entorno `jsdom`) y `babel.config.cjs` (JSX y módulos ES).

- `jest.mock('../api/entidadService')` reemplaza los servicios por funciones simuladas (`jest.fn()`): no hay HTTP real y los tests son rápidos y deterministas.
- `mockResolvedValueOnce` simula una respuesta exitosa; `mockRejectedValueOnce`, un error 400 del backend.
- Las páginas se renderizan dentro de `MemoryRouter` (`tests/utils/renderConRouter.jsx`) para probar las rutas `/:id/editar`.

Qué se verifica: render de datos, payload exacto de POST/PUT, bloqueo del envío cuando la validación JS falla, alertas de error, redirección de rutas protegidas por rol, login y reglas de validación (RUT, email, teléfono, fecha, cupos).

> Nota: Jest 30 oculta el detalle de los tests que pasan cuando detecta que lo ejecuta un agente de IA (variables `AI_AGENT` o `CLAUDECODE`). En una terminal normal se ve cada test con ✓.
