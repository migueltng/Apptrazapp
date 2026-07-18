# AGENTS.md

Guías para agentes trabajando en este repositorio. El plan completo está en `PLAN.md`.

## Stack

| Capa | Elección |
|---|---|
| Backend | Node.js + TypeScript, Express, Prisma ORM |
| Base de datos | MySQL / MariaDB |
| App móvil | React Native + Expo (managed) |
| Autenticación | JWT (access + refresh tokens) |
| Código compartido | Zod schemas en `packages/shared/` |
| Monorepo | npm workspaces |

## Estructura

```
packages/
├── backend/   # Web service (Express + Prisma)
├── mobile/    # App Expo
└── shared/    # Tipos y validadores compartidos
```

## Convenciones

- TypeScript estricto en toda la codebase.
- Validación con Zod, nunca duplicar tipos manualmente (`shared/` es la fuente de verdad).
- Prisma para schema, migrations y queries; evitar SQL crudo.
- Variables de entorno con dotenv (nunca commitear `.env`).
- Nombres de tablas/rutas en inglés; mensajes al usuario en español.
- Commits en español, formato `tipo: mensaje` (ej: `feat: agregar login`).

## Estado actual

Proyecto planificado — pendiente de scaffold inicial (Fase 1 del plan).
