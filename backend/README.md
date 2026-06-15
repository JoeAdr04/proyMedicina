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

## Docker

El proyecto ya trae una configuracion lista para Docker en la raiz del repositorio.

1. Asegurate de tener el archivo `.env` en la raiz. Puedes copiar `.env.example`.
2. Construye y levanta todo el stack:

```bash
docker compose up -d --build
```

3. Abre la aplicacion en el navegador:

```text
http://localhost:8080
```

4. Para ver los logs:

```bash
docker compose logs -f
```

5. Para detener todo:

```bash
docker compose down
```

La base de datos se inicializa automaticamente con:

- `database/docker-init-schema.sql`
- `database/docker-seed-core.sql`
- `database/seeds_test_data.sql`

Eso deja un esquema limpio con ambientes, usuarios de prueba y los datos demo necesarios para que los servicios arranquen en Docker.

## Endpoints de salud

- `GET /health` (gateway)
- `GET /api/usuarios/health`
- `GET /api/ambientes/health`
- `GET /api/eventos/health`

## Base de datos

Los scripts SQL y migraciones estan en `database/`.
