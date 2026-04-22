const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const dotenv = require('dotenv');

dotenv.config({ path: require('path').resolve(__dirname, '../../.env') });

const app = express();
const port = Number(process.env.GATEWAY_PORT || 3000);

const usuariosTarget = `http://localhost:${process.env.USUARIOS_SERVICE_PORT || 3001}`;
const ambientesTarget = `http://localhost:${process.env.AMBIENTES_SERVICE_PORT || 3002}`;
const eventosTarget = `http://localhost:${process.env.EVENTOS_SERVICE_PORT || 3003}`;

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'gateway' });
});

app.use('/api/usuarios', createProxyMiddleware({ target: usuariosTarget, changeOrigin: true }));
app.use('/api/ambientes', createProxyMiddleware({ target: ambientesTarget, changeOrigin: true }));
app.use('/api/eventos', createProxyMiddleware({ target: eventosTarget, changeOrigin: true }));

app.listen(port, () => {
  console.log(`Gateway running on port ${port}`);
});
