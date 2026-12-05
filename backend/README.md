# 🏔️ Nómada Austral — Agencia de Turismo

Documentación técnica y funcional del sistema **Nómada Austral**, desarrollado con **Spring Boot 4.0.2 + SQLite** (Backend) y **React + Vite + React-Bootstrap + Axios + Vitest** (Frontend).

---

## 1. 🎯 Definición del Proyecto
Plataforma web de gestión operativa para una operadora turística especializada en el sur de Chile. Permite administrar el catálogo de destinos geográficos, configurar paquetes turísticos con tarifas y control de cupos en tiempo real, registrar pasajeros y gestionar reservas con cálculo automático de montos y contratación de servicios adicionales (traslados, seguros o equipamiento).

---

## 2. 🗺️ Mapa del Sitio (Frontend React)
```text
🏠 Nómada Austral (/)
├── 📍 /destinos                  # Catálogo de ciudades y localidades turísticas (CRUD)
├── 🎒 /paquetes                  # Oferta de paquetes turísticos con filtro por destino y cupos
├── 🧳 /clientes                  # Nómina y registro de pasajeros
├── 🎫 /reservas                  # Emisión de reservas (descuento de cupos) y cancelaciones
└── ➕ /servicios-adicionales     # Gestión de extras asociados a reservas confirmadas
```

---

## 3. 🚀 Cómo Levantar y Probar el Repositorio

### ⚙️ Backend (Spring Boot — Puerto `8081`)
1. Clonar el repositorio e ingresar a la carpeta raíz del backend.
2. Ejecutar el servidor con Maven Wrapper:
   ```bash
   ./mvnw spring-boot:run
   ```
3. Verificar la creación automática de la base de datos SQLite (`nomadaaustral.db`) y la precarga inicial (`DataLoader`).
4. Abrir la documentación interactiva **Swagger UI**:
   * 🔗 `http://localhost:8081/swagger-ui/index.html`
5. **Prueba rápida de humo en Swagger:**
   * Ejecutar `GET /api/v1/paquetes` para verificar los paquetes precargados y sus cupos iniciales.
   * Ejecutar `POST /api/v1/reservas` con una cantidad superior a los cupos disponibles para comprobar la respuesta controlada `400 Bad Request` de `GlobalExceptionHandler`.

### 💻 Frontend (React + Vite — Puerto `5173`)
1. Ingresar a la carpeta del proyecto React e instalar dependencias:
   ```bash
   npm install
   ```
2. Verificar en `src/api/axiosConfig.js` que la URL base apunte a `http://localhost:8081/api/v1`.
3. Levantar el entorno de desarrollo:
   ```bash
   npm run dev
   ```
4. Ejecutar la suite de pruebas unitarias e integración con **Vitest**:
   ```bash
   npm test
   ```

---

## 4. 📋 Casos de Uso Principales (50% Evaluación Código)
| Código | Caso de Uso | Flujo Principal y Regla de Negocio | Endpoints Involucrados |
| :--- | :--- | :--- | :--- |
| **CU-01** | 📍 **Mantenedor de Destinos** | Crear, listar, editar y eliminar destinos geográficos con validación de campos obligatorios (`@NotBlank`). | `GET / POST / PUT / DELETE` `/api/v1/destinos` |
| **CU-02** | 🎒 **Gestión de Paquetes Turísticos** | Registrar paquetes asociados a un destino existente, definiendo tarifa por persona y cupos disponibles. | `GET / POST / PUT / DELETE` `/api/v1/paquetes` |
| **CU-03** | 🧳 **Registro de Pasajeros** | Inscribir clientes validando formato de correo electrónico (`@Email`) y datos de contacto. | `GET / POST / PUT / DELETE` `/api/v1/clientes` |
| **CU-04** | 🎫 **Reserva con Control de Cupos** | Validar cupos suficientes; descontar pasajeros reservados, calcular `totalPagar` y confirmar. Si no hay cupos, capturar error `400` en React. | `POST /api/v1/reservas` |
| **CU-05** | ➕ **Cancelación y Servicios Extra** | Cancelar una reserva (devolviendo cupos al paquete) o agregar servicios adicionales sumando su valor al `totalPagar` de una reserva activa. | `PATCH /api/v1/reservas/{id}/cancelar` <br> `POST /api/v1/servicios-adicionales` |