# Backend Microservicios - Gestion de Aulas

Base inicial de backend con arquitectura de microservicios usando Express y PostgreSQL.

## Servicios

- `gateway` en puerto `3000`
- `usuarios-service` en puerto `3001`
- `ambientes-service` en puerto `3002`
- `eventos-service` en puerto `3003`

## Requisitos

- Node.js 20+
- PostgreSQL (base `db_medicina`)

## Arranque

1. Copiar variables: crear `.env` basado en `.env.example`.
2. Instalar dependencias:

```bash
npm install
```

3. Iniciar en desarrollo:

```bash
npm run dev
```

## Endpoints de salud

- `GET /health` (gateway)
- `GET /api/usuarios/health`
- `GET /api/ambientes/health`
- `GET /api/eventos/health`

## Base de datos

Los scripts SQL y migraciones estan en `database/`.
