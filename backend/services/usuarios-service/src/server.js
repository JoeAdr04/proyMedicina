const express = require('express');
const dotenv = require('dotenv');
const { createPool } = require('@proymedicina/shared');

dotenv.config({ path: require('path').resolve(__dirname, '../../../.env') });

const app = express();
const port = Number(process.env.USUARIOS_SERVICE_PORT || 3001);
const pool = createPool();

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

app.listen(port, () => {
  console.log(`usuarios-service running on port ${port}`);
});
