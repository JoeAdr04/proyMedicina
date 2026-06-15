const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const dotenv = require('dotenv');

dotenv.config({ path: require('path').resolve(__dirname, '../../.env') });

const app = express();
const port = Number(process.env.GATEWAY_PORT || 3000);

const usuariosHost = process.env.USUARIOS_SERVICE_HOST || 'localhost';
const ambientesHost = process.env.AMBIENTES_SERVICE_HOST || 'localhost';
const eventosHost = process.env.EVENTOS_SERVICE_HOST || 'localhost';

const usuariosTarget = `http://${usuariosHost}:${process.env.USUARIOS_SERVICE_PORT || 3001}`;
const ambientesTarget = `http://${ambientesHost}:${process.env.AMBIENTES_SERVICE_PORT || 3002}`;
const eventosTarget = `http://${eventosHost}:${process.env.EVENTOS_SERVICE_PORT || 3003}`;

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'gateway' });
});

function makeProxy(path, pathPrefix, target) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: {
      [pathPrefix]: ''
    },
    onError: (err, req, res) => {
      console.error(`Proxy error for ${path} -> ${target}:`, err && err.message ? err.message : err);
      try {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Servicio destino no disponible.' }));
      } catch (e) {
        // If response already sent or other error, just log
        console.error('Failed to send proxy error response:', e);
      }
    }
  });
}

app.use('/api/usuarios', makeProxy('/api/usuarios', '^/api/usuarios', usuariosTarget));
app.use('/api/ambientes', makeProxy('/api/ambientes', '^/api/ambientes', ambientesTarget));
app.use('/api/eventos', makeProxy('/api/eventos', '^/api/eventos', eventosTarget));

app.listen(port, () => {
  console.log(`Gateway running on port ${port}`);
});
