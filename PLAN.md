# Plan — Apptrazapp

Sistema de **gestión de inventarios** con app móvil conectada a un web service.
Multitenant, con autenticación, escaneo QR, geolocalización y sincronización offline.

---

## Stack

| Capa | Tecnología |
|---|---|
| Backend | Node.js + TypeScript, Express/Fastify |
| Base de datos | MySQL / MariaDB |
| ORM | Prisma (tipado seguro, migrations) |
| App móvil | React Native con Expo (managed workflow) |
| Autenticación | JWT (access + refresh tokens) |
| Mapas | React Native Maps + OpenStreetMap / Google Maps |
| Código compartido | Zod schemas + tipos compartidos (`shared/`) |

---

## Estructura del monorepo

```
Apptrazapp/
├── packages/
│   ├── backend/          # Web service (Node.js + Express/Fastify)
│   │   ├── prisma/       # Schema + migrations
│   │   ├── src/
│   │   │   ├── modules/  # Módulos por dominio (auth, inventory, etc.)
│   │   │   ├── core/     # Middlewares, utils, errores
│   │   │   └── app.ts    # Entrypoint
│   │   └── package.json
│   ├── mobile/           # App React Native (Expo)
│   │   ├── src/
│   │   │   ├── screens/
│   │   │   ├── components/
│   │   │   ├── services/  # API client, auth, offline queue
│   │   │   └── hooks/
│   │   └── package.json
│   └── shared/           # Tipos, validaciones (Zod), constantes
│       ├── types/
│       ├── validators/
│       └── package.json
├── AGENTS.md
├── PLAN.md
└── package.json          # Root (workspaces)
```

---

## Arquitectura del backend

### Módulos (por dominio)

| Módulo | Responsabilidad |
|---|---|
| `auth` | Registro, login, refresh token, cambio de contraseña |
| `tenants` | Creación/gestión de organizaciones multitenant |
| `users` | CRUD de usuarios por tenant, roles (admin, operador) |
| `locations` | Geolocalización de almacenes, puntos de interés |
| `categories` | Categorías de productos |
| `products` | CRUD de productos, SKU, códigos de barra, imagen |
| `inventory` | Stock actual, movimientos, ajustes |
| `movements` | Historial de entradas/salidas/traslados con ubicación GPS |
| `scans` | Registro de escaneos QR con timestamp y ubicación |

### API REST

```
POST   /api/auth/register         # Registro público (crea tenant)
POST   /api/auth/login            # Login -> JWT
POST   /api/auth/refresh          # Refresh token

GET    /api/products              # Productos del tenant (filtro, paginación)
POST   /api/products              # Crear producto
GET    /api/products/:id          # Detalle
PUT    /api/products/:id          # Actualizar
DELETE /api/products/:id          # Eliminar (soft)

POST   /api/inventory/adjust      # Ajustar stock (con ubicación GPS)
GET    /api/inventory/:productId  # Stock actual

GET    /api/movements             # Historial de movimientos (filtros)
POST   /api/movements              # Registrar entrada/salida/traslado

POST   /api/scans                 # Registrar escaneo QR (ubicación + timestamp)
GET    /api/scans                 # Historial de escaneos del tenant

GET    /api/locations             # Ubicaciones del tenant
POST   /api/locations             # Crear ubicación (con lat/lng)

GET    /api/users                 # Usuarios del tenant (admin)
POST   /api/users                 # Invitar operador
```

### Autenticación multitenant

- Cada `User` pertenece a un `Tenant`.
- El tenant se detecta automáticamente a través del JWT.
- Los datos están aislados por `tenantId` a nivel de query (Prisma middleware).
- El registro público crea un nuevo tenant automáticamente.

---

## Arquitectura de la app móvil

### Pantallas principales

```
Auth Stack
├── Login
├── Register (crea tenant)
└── ForgotPassword

Main Stack (requiere sesión)
├── Dashboard        # Resumen: total productos, movimientos recientes
├── Products         # Lista + buscador + escáner QR
│   ├── ProductDetail
│   └── ProductForm  # Crear/editar
├── Inventory        # Stock actual por producto/ubicación
├── Movements        # Historial de movimientos
├── Scan             # Escáner QR (cámara) -> registrar movimiento
├── Locations        # Mapa con ubicaciones del tenant
├── Users (admin)    # Gestión de operadores
└── Settings         # Perfil, tema, cerrar sesión
```

### Estrategia offline

Kit de herramientas: **Expo SQLite** (base local) + **NetInfo** (detección de red).

- Las escrituras (movimientos, escaneos) se guardan primero en SQLite local.
- Una queue de sincronización procesa las operaciones cuando hay conexión.
- Las lecturas muestran datos cacheados con un indicador de "última sincronización".
- Conflictos: last-write-wins con timestamp del dispositivo.

### Escaneo QR

- Usar `expo-camera` para escanear códigos QR/barras.
- El escaneo busca por código de barra en los productos del tenant.
- Si el producto existe: permite registrar un movimiento (entrada/salida/traslado) con ubicación GPS automática.
- Si no existe: permite crear producto rápido con los datos del código.

---

## Base de datos (MySQL)

### Tablas principales

```
tenants          id, name, slug, created_at
users            id, tenant_id, email, name, role, password_hash
products         id, tenant_id, sku, barcode, name, description, category_id, image_url, active
categories       id, tenant_id, name
locations        id, tenant_id, name, address, lat, lng, active
inventory        id, tenant_id, product_id, location_id, quantity (check >= 0)
movements        id, tenant_id, product_id, location_id, user_id, type (in/out/transfer), quantity, lat, lng, notes, created_at
scans            id, tenant_id, user_id, product_id, barcode, lat, lng, created_at
refresh_tokens   id, user_id, token, expires_at
```

Índices: `(tenant_id, barcode)`, `(tenant_id, sku)`, `(tenant_id, created_at)`.

---

## Fases de implementación

### Fase 1 — Fundación (sprint 1)
- [ ] Inicializar monorepo con npm workspaces
- [ ] Configurar TypeScript compartido (`shared/`)
- [ ] Scaffold backend con Express, Prisma, MySQL
- [ ] Modelo de datos inicial (tenants, users, products)
- [ ] Auth: register, login, JWT, refresh token
- [ ] Middleware multitenant

### Fase 2 — Backend de inventario (sprint 2)
- [ ] CRUD de productos
- [ ] CRUD de categorías
- [ ] CRUD de ubicaciones
- [ ] Módulo de inventario (stock, ajustes)
- [ ] Módulo de movimientos
- [ ] Módulo de escaneos

### Fase 3 — App móvil básica (sprint 3)
- [ ] Inicializar Expo + navegación (Auth Stack / Main Stack)
- [ ] Pantallas: Login, Register, Dashboard
- [ ] Servicio API con Axios + interceptors (JWT)
- [ ] Lista de productos con búsqueda
- [ ] Detalle y formulario de producto
- [ ] Escáner QR con expo-camera

### Fase 4 — Geolocalización y mapa (sprint 4)
- [ ] Mapa de ubicaciones con React Native Maps
- [ ] Captura de GPS al registrar movimientos
- [ ] Selector de ubicación en formularios
- [ ] Historial de movimientos con mapa

### Fase 5 — Offline (sprint 5)
- [ ] SQLite local con esquema espejo
- [ ] Queue de sincronización con lógica de reintentos
- [ ] Cache de lecturas con indicador de estado
- [ ] Resolución de conflictos

### Fase 6 — Pulido (sprint 6)
- [ ] Roles y permisos (admin vs operador)
- [ ] Gestión de usuarios en app
- [ ] Dashboard con indicadores
- [ ] Pruebas end-to-end
- [ ] Documentación API (OpenAPI/Swagger)
- [ ] CI/CD básico

---

## Decisiones técnicas clave

| Decisión | Opción elegida | Alternativas consideradas |
|---|---|---|
| ORM | Prisma | TypeORM, Drizzle |
| Validación | Zod (compartido) | Joi, Yup |
| App framework | Expo (managed) | React Native CLI, bare workflow |
| Navegación en app | expo-router | React Navigation |
| Mapas | react-native-maps | Mapbox, Leaflet |
| Estado global | Zustand + React Query | Redux, MobX |
| Estilo | Tailwind (NativeWind) | StyleSheet, Styled Components |
| Monorepo | npm workspaces | Turborepo, pnpm workspaces, Nx |
| Offline | Expo SQLite + queue propia | WatermelonDB, RxDB |
| ESLint + Prettier | Configuración estándar | — |

---

## URLs de desarrollo

| Servicio | URL |
|---|---|
| Backend (local) | `http://localhost:3000` |
| Base de datos | `mysql://localhost:3306/apptrazapp` |
| App (Expo dev) | `npx expo start` (escanea QR con Expo Go) |
| Prisma Studio | `npx prisma studio` (UI para ver datos) |
