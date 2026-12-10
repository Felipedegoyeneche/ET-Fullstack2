# Nómada Austral — Agencia de Turismo

Formativa N°3 — Fullstack Arcade Edition. Aplicación React (frontend) conectada a la API REST de Spring Boot + SQLite (backend, puerto **8081**).

## Integrantes

- Felipe de Goyeneche
- Maximiliano Masferrer
- Rodrigo Zuñiga

## Estructura

```
nomada/
├── frontend/   React + Vite + React-Bootstrap + Axios + Jest
└── backend/    Spring Boot + SQLite (repo spring-nomada-austral, sin modificar)
```

## Requisitos

- Node.js y npm
- Maven (comando `mvn` disponible en la terminal)
- JDK 17, 21 o 25 (con JDK 26 o superior el backend no compila). El script elige solo la versión correcta en macOS.

## Cómo usar el código

### 1. Instalar dependencias (solo la primera vez)

```bash
cd frontend
npm install
```

`npm install` se corre **solo en `frontend/`**: el backend no usa npm, así que ahí da error `ENOENT ... package.json`.

### 2. Iniciar la aplicación

Desde `frontend/`:

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia el backend (lo compila si falta) y la app en http://localhost:5173 |
| `npm run build` | Compila el backend (.jar) y el frontend (dist/) y luego inicia la app |
| `npm run preview` | Inicia el backend y sirve la versión compilada (dist/) en http://localhost:5173 |
| `npm run compilar` | Solo compila backend + frontend, sin iniciar nada |
| `npm test` | Ejecuta las pruebas unitarias del frontend con **Jest** (41 tests, detalle por test) |
| `npm run test:coverage` | Igual que `npm test`, con reporte de cobertura |

O desde `backend/`, con los mismos modos:

```bash
cd backend
./iniciar.sh            # igual que npm run dev
./iniciar.sh build      # también: preview, compilar
```

- Si el backend (8081) o el frontend (5173) **ya están corriendo, no se vuelven a iniciar**.
- **Ctrl+C** detiene solo lo que se inició en esa terminal.
- Swagger del backend: http://localhost:8081/swagger-ui/index.html

## Autenticación y roles

La API está protegida con **Spring Security + JWT**. Al iniciar el backend por primera vez se crean estos usuarios de prueba (contraseñas cifradas con BCrypt en SQLite):

| Usuario | Contraseña | Rol | Acceso |
|---|---|---|---|
| `admin` | `Admin123!` | ADMIN | Todo el CRUD de destinos, pasajeros, paquetes y reservas |
| `cliente` | `Cliente123!` | CLIENTE | Consultar y crear/cancelar reservas |

- `POST /api/v1/auth/login` devuelve `{ token, username, rol }`. React guarda la sesión en `localStorage` y Axios envía `Authorization: Bearer <token>` en cada petición.
- Sin token la API responde **401**; con un rol sin permiso responde **403**.
- En React, las rutas privadas usan `<RutaProtegida>`: sin sesión redirige a `/login` y con un rol no autorizado a `/no-autorizado`.

## Módulos de la aplicación

| Caso de uso | Ruta | Qué permite |
|---|---|---|
| CU-01 Destinos | `/destinos`, `/destinos/:id/editar` | CRUD completo de destinos |
| CU-02 Pasajeros | `/clientes`, `/clientes/:id/editar` | CRUD completo de pasajeros (RUT con dígito verificador) |
| CU-03 Paquetes | `/paquetes`, `/paquetes/:id/editar` | CRUD completo de paquetes eligiendo destino (`<Form.Select>`) |
| CU-04 Reservas | `/reservas` | Reservar (descuenta cupos), cancelar (los devuelve) y alerta si no hay cupo |

Ejemplo rápido: en **Reservas**, elige *Matías Rojas* + *Circuito W* con 2 pasajeros → los cupos bajan de 10 a 8. Con 99 pasajeros la validación del formulario avisa que no alcanzan los cupos, sin llamar a la API.

## Problemas comunes

| Mensaje | Solución |
|---|---|
| `Cannot find module .../node_modules/vite/...` | Falta `npm install` en `frontend/` |
| `npm error ENOENT ... backend/package.json` | `npm install` se corre en `frontend/`, no en `backend/` |
| "No se pudo conectar con el backend en el puerto 8081" | El backend no está corriendo: usa `npm run dev` o `./iniciar.sh` |
| `Port 5173 is already in use` | Otra app usa el puerto; ciérrala con Ctrl+C en su terminal |

Para volver a los datos de ejemplo originales: detén el backend, borra `backend/nomada_austral.db` y vuelve a iniciarlo.

Más detalle técnico (estructura de carpetas, tests y guion del video) en [frontend/README.md](frontend/README.md).
