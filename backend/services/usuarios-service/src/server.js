const express = require('express');
const dotenv = require('dotenv');
const { createPool } = require('@proymedicina/shared');

dotenv.config({ path: require('path').resolve(__dirname, '../../../.env') });

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const port = Number(process.env.USUARIOS_SERVICE_PORT || 3001);
const pool = createPool();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, service: 'usuarios-service', db: 'up' });
  } catch (error) {
    res.status(500).json({ ok: false, service: 'usuarios-service', db: 'down', error: error.message });
  }
});

app.get('/usuarios', async (_req, res) => {
  const query = 'SELECT id, nombre, paterno, materno, correo, rol FROM public.usuarios ORDER BY id DESC LIMIT 100';
  const { rows } = await pool.query(query);
  res.json(rows);
});

async function findUserByEmailOrPhone(identifier) {
  const query = `
    SELECT id, paterno, materno, nombre, telefono, correo, contrasena, rol
    FROM public.usuarios
    WHERE correo = $1 OR telefono = $2
    LIMIT 1
  `;

  const { rows } = await pool.query(query, [identifier, identifier]);
  return rows[0] || null;
}

app.post('/register', async (req, res) => {
  const { paterno, materno, nombre, telefono, correo, contrasena, rol } = req.body || {};

  if (!paterno || !materno || !nombre || !correo || !contrasena || !rol) {
    return res.status(400).json({ ok: false, error: 'Faltan campos obligatorios.' });
  }

  try {
    // check existing by correo or telefono
    const existing = await pool.query('SELECT id FROM public.usuarios WHERE correo = $1 OR telefono = $2 LIMIT 1', [correo, telefono || null]);
    if (existing.rowCount) {
      return res.status(409).json({ ok: false, error: 'Ya existe un usuario con ese correo o telefono.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(contrasena, salt);

    const insert = await pool.query(
      `INSERT INTO public.usuarios (paterno, materno, nombre, telefono, correo, contrasena, rol)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, paterno, materno, nombre, telefono, correo, rol`,
      [paterno, materno, nombre, telefono || null, correo, hash, rol]
    );

    const user = insert.rows[0];
    return res.status(201).json({ ok: true, message: 'Usuario registrado.', usuario: user });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
});

app.post('/login', async (req, res) => {
  const { identifier, contrasena } = req.body || {};

  if (!identifier || !contrasena) {
    return res.status(400).json({ ok: false, error: 'Debe enviar correo/telefono y contrasena.' });
  }

  try {
    const user = await findUserByEmailOrPhone(identifier);
    if (!user) {
      return res.status(401).json({ ok: false, error: 'Credenciales invalidas.' });
    }

    const match = await bcrypt.compare(contrasena, user.contrasena);
    if (!match) {
      return res.status(401).json({ ok: false, error: 'Credenciales invalidas.' });
    }

    const token = jwt.sign({ id: user.id, correo: user.correo, rol: user.rol }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    const safeUser = {
      id: user.id,
      paterno: user.paterno,
      materno: user.materno,
      nombre: user.nombre,
      telefono: user.telefono,
      correo: user.correo,
      rol: user.rol
    };

    return res.json({ ok: true, token, usuario: safeUser });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
});

function authenticateToken(req, res, next) {
  const header = req.headers['authorization'];
  const token = header && header.split(' ')[1];
  if (!token) return res.status(401).json({ ok: false, error: 'No token provided.' });

  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) return res.status(401).json({ ok: false, error: 'Invalid token.' });
    req.user = payload;
    next();
  });
}

app.get('/me', authenticateToken, async (req, res) => {
  try {
    const { id } = req.user || {};
    const { rows } = await pool.query('SELECT id, paterno, materno, nombre, telefono, correo, rol FROM public.usuarios WHERE id = $1', [id]);
    if (!rows.length) return res.status(404).json({ ok: false, error: 'Usuario no encontrado.' });
    return res.json({ ok: true, usuario: rows[0] });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
});

// Return JSON 404 for unknown routes to avoid HTML responses
app.use((req, res) => {
  res.status(404).json({ ok: false, error: 'Ruta no encontrada.' });
});

// Centralized error handler that returns JSON
app.use((err, req, res, next) => {
  console.error('Unhandled error in usuarios-service:', err);
  res.status(500).json({ ok: false, error: err && err.message ? err.message : 'Internal server error' });
});

app.listen(port, () => {
  console.log(`usuarios-service running on port ${port}`);
});
