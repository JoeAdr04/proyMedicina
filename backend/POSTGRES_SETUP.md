# 🐘 Configuración de PostgreSQL

## Paso 1: Completar la instalación de PostgreSQL

Durante la instalación de PostgreSQL, asegúrate de:
- ✅ Anotar la contraseña del usuario `postgres` (por defecto, muchos usan: `postgres`)
- ✅ Puerto por defecto: `5432`
- ✅ Marcar la opción de instalar **pgAdmin** (interfaz gráfica)

## Paso 2: Crear la base de datos

### Opción A - Usando pgAdmin (Interfaz Gráfica)

1. Abre **pgAdmin 4** (se instaló con PostgreSQL)
2. Conéctate al servidor local (usuario: `postgres`, contraseña: la que configuraste)
3. Click derecho en "Databases" → "Create" → "Database..."
4. Nombre: `medicina_db`
5. Click en "Save"

### Opción B - Usando línea de comandos (psql)

```bash
# Abrir PowerShell y ejecutar:
psql -U postgres

# Dentro de psql, crear la base de datos:
CREATE DATABASE medicina_db;

# Salir de psql:
\q
```

## Paso 3: Instalar las nuevas dependencias de Python

En tu terminal de backend (con el entorno virtual activado):

```bash
cd backend
# Activar entorno virtual si no está activado
venv\Scripts\activate

# Instalar nuevas dependencias
pip install -r requirements.txt
```

## Paso 4: Configurar las credenciales

El archivo `.env` ya está creado con valores por defecto:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/medicina_db
```

**Si tu configuración es diferente**, edita el archivo `backend/.env`:
- Cambia `postgres:postgres` por `usuario:contraseña`
- Cambia `medicina_db` por el nombre de tu base de datos

Formato: `postgresql://USUARIO:CONTRASEÑA@localhost:5432/NOMBRE_DB`

## Paso 5: Inicializar la base de datos con datos de ejemplo

```bash
cd backend
python init_db.py
```

Deberías ver:
```
🔄 Creando tablas en la base de datos...
📝 Insertando datos de ejemplo...
✅ Base de datos inicializada correctamente!
📊 Se insertaron 7 aulas de ejemplo.
```

## Paso 6: Ejecutar el servidor Flask

```bash
python app.py
```

Deberías ver:
```
 * Running on http://127.0.0.1:5000
```

## Paso 7: Verificar la conexión

Abre tu navegador en: `http://localhost:5000`

Deberías ver:
```json
{
  "mensaje": "API de Gestión de Aulas - Medicina",
  "version": "2.0 - PostgreSQL",
  "base_datos": "conectada"
}
```

## 🔧 Solución de Problemas

### Error: "could not connect to server"
- Verifica que PostgreSQL esté corriendo
- Windows: Busca "Services" → "postgresql-x64-XX" debe estar "Running"
- O ejecuta: `pg_ctl status`

### Error: "password authentication failed"
- Verifica tu contraseña en el archivo `.env`
- La contraseña es la que configuraste durante la instalación

### Error: "database does not exist"
- Asegúrate de haber creado la base de datos `medicina_db`
- Ejecuta: `psql -U postgres -c "CREATE DATABASE medicina_db;"`

### Ver las tablas creadas (psql):
```bash
psql -U postgres -d medicina_db

# Dentro de psql:
\dt                    # Listar tablas
SELECT * FROM aulas;   # Ver contenido de aulas
\q                     # Salir
```

### Ver las tablas creadas (pgAdmin):
1. Abre pgAdmin
2. Navega: Servers → PostgreSQL → Databases → medicina_db → Schemas → public → Tables
3. Click derecho en "aulas" → View/Edit Data → All Rows

## 📊 Nuevas Funcionalidades

Con PostgreSQL ahora tienes:
- ✅ **CRUD completo**: Crear, Leer, Actualizar, Eliminar aulas
- ✅ **Persistencia**: Los datos se guardan permanentemente
- ✅ **Validaciones**: No se permiten nombres duplicados
- ✅ **Soft delete**: Las aulas se desactivan, no se eliminan
- ✅ **Timestamps**: Fecha de creación y actualización automática
- ✅ **Campo descripción**: Información adicional sobre cada aula
- ✅ **Modelo Reserva**: Preparado para futuras implementaciones

## 🚀 Endpoints Disponibles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/aulas` | Obtener todas las aulas activas |
| GET | `/api/aulas/<id>` | Obtener un aula específica |
| POST | `/api/aulas` | Crear una nueva aula |
| PUT | `/api/aulas/<id>` | Actualizar un aula |
| DELETE | `/api/aulas/<id>` | Desactivar un aula |

## 📝 Ejemplo de uso con cURL

```bash
# Crear una nueva aula
curl -X POST http://localhost:5000/api/aulas \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Lab Farmacología","capacidad":30,"tipo":"Laboratorio","descripcion":"Lab con equipos de análisis"}'

# Actualizar un aula
curl -X PUT http://localhost:5000/api/aulas/1 \
  -H "Content-Type: application/json" \
  -d '{"capacidad":45}'

# Desactivar un aula
curl -X DELETE http://localhost:5000/api/aulas/1
```
