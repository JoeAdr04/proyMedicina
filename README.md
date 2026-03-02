# Sistema de Gestión de Aulas y Laboratorios - Medicina

Sistema para gestionar aulas y laboratorios de la Facultad de Medicina, construido con Flask + PostgreSQL (Backend) y React (Frontend).

## 📋 Estructura del Proyecto

```
proyMedicina/
├── backend/              # API Flask con PostgreSQL
│   ├── app.py           # Aplicación principal
│   ├── models.py        # Modelos de base de datos
│   ├── config.py        # Configuración
│   ├── init_db.py       # Script de inicialización
│   ├── requirements.txt # Dependencias Python
│   ├── .env             # Variables de entorno (no subir a git)
│   └── POSTGRES_SETUP.md # Guía de configuración PostgreSQL
└── frontend/            # Aplicación React
    ├── public/
    ├── src/
    └── package.json
```

## 🚀 Instalación y Ejecución

### Prerequisitos

- **Python 3.8+** instalado
- **Node.js 16+** y npm instalados
- **PostgreSQL 12+** instalado y corriendo

### Backend (Flask + PostgreSQL)

1. **Instalar y configurar PostgreSQL**
   
   Sigue la guía detallada en: [`backend/POSTGRES_SETUP.md`](backend/POSTGRES_SETUP.md)
   
   Resumen rápido:
   ```bash
   # Crear la base de datos (en psql o pgAdmin)
   CREATE DATABASE medicina_db;
   ```

2. **Configurar el backend**:
   ```bash
   cd backend
   
   # Crear entorno virtual (RECOMENDADO)
   python -m venv venv
   
   # Activar entorno virtual
   # Windows:
   venv\Scripts\activate
   # Linux/Mac:
   source venv/bin/activate
   
   # Instalar dependencias
   pip install -r requirements.txt
   ```

3. **Configurar credenciales de base de datos**:
   
   Edita `backend/.env` si tus credenciales son diferentes:
   ```
   DATABASE_URL=postgresql://postgres:TU_CONTRASEÑA@localhost:5432/medicina_db
   ```

4. **Inicializar base de datos con datos de ejemplo**:
   ```bash
   python init_db.py
   ```

5. **Ejecutar el servidor Flask**:
   ```bash
   python app.py
   ```
   **CRUD Completo**: Crear, Leer, Actualizar y Eliminar aulas
- ✅ Listar todas las aulas y laboratorios activos
- ✅ Ver detalles de cada aula/laboratorio
- ✅ Agregar nuevas aulas/laboratorios con validación
- ✅ Editar información de aulas existentes
- ✅ Desactivar aulas (soft delete)
- ✅ Base de datos persistente con PostgreSQL
- ✅ Interfaz responsive y amigable
- ✅ Validación de duplicados
- ✅ Timestamps automáticos

## 🛠️ Tecnologías Utilizadas

**Backend:**
- Flask 3.0.0
- Flask-SQLAlchemy 3.1.1
- PostgreSQL (psycopg2)
- Flask-CORS 4.0.0
- Python-dotenv 1.0.0
- Python 3.x

**Frontend:**
- React 18.2.0
- CSS3
- Fetch API

**Base de Datos:**
- PostgreSQL 12+
- Modelo relacional con SQLAlchemy ORMt
   ```
   
   El frontend se abrirá automáticamente en: `http://localhost:3000`

## 📝 Funcionalidades Actuales

- ✅ Listar todas las aulas y laboratorios
- ✅ Ver detalles de cada aula/laboratorio
- ✅ Agregar nuevas aulas/laboratorios
- ✅ Interfaz responsive y amigable

## 🛠️ Tecnologías Utilizadas

**Backend:**
- Flask 3.0.0
- Flask-CORS 4.0.0
- Python 3.x

**Frontend:**
- React 18.2.0
- CSS3
- Fetch API

## 📌 Notas Importantes

### ¿Por qué usar entorno virtual?

✅ **Ventajas del entorno virtual (venv):**
- Aísla las dependencias del proyecto
- Evita conflictos entre versiones de paquetes
- Facilita la reproducción del entorno en otros equipos
- Mantiene limpio tu sistema Python global

##✅ ~~Base de datos PostgreSQL~~ (Implementado)
- ✅ ~~CRUD completo~~ (Implementado)
- 🔲 Sistema de reservas de aulas
- 🔲 Gestión de horarios y disponibilidad
- 🔲 Autenticación de usuarios (login/registro)
- 🔲 Roles y permisos (admin, docente, estudiante)
- 🔲 Dashboard con estadísticas
- 🔲 Reportes en PDF
- 🔲 Notificaciones de reservas
- 🔲 Calendario interactivo
### Solución de Problemas

- Si Flask no inicia: Verifica que el entorno virtual esté activado
- Si React no conecta con Flask: Verifica que Flask esté corriendo en el puerto 5000
- Si hay errores de CORS: Flask-CORS ya está configurado, reinicia ambos servidores

## 🔄 Próximas Mejoras

- Base de datos (SQLite o PostgreSQL)
- Sistema de reservas de aulas
- Gestión de horarios
- Autenticación de usuarios
- CRUD completo (editar y eliminar aulas)

## 📧 Soporte

Para cualquier duda o problema, consulta la documentación de:
- [Flask](https://flask.palletsprojects.com/)
- [React](https://react.dev/)
