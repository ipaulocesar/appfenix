const http = require('http');
const path = require('path');
const fs = require('fs');
const url = require('url');

const PORT = process.env.PORT || 4000;
const CLIENT_DIR = path.join(__dirname, '..', 'client');
const VALID_USER = { username: 'Admin', password: 'Admin' };

function sendJSON(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function handleLogin(req, res) {
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > 1e6) req.connection.destroy();
  });

  req.on('end', () => {
    try {
      const payload = body ? JSON.parse(body) : {};
      if (payload.username === VALID_USER.username && payload.password === VALID_USER.password) {
        const token = `fake-token-${Date.now()}`;
        sendJSON(res, 200, { token, user: VALID_USER.username });
      } else {
        sendJSON(res, 401, { message: 'Credenciais inválidas.' });
      }
    } catch (error) {
      sendJSON(res, 400, { message: 'Payload inválido.' });
    }
  });
}

function serveStatic(req, res) {
  const parsedUrl = url.parse(req.url);
  let pathname = parsedUrl.pathname;

  if (pathname === '/') {
    pathname = '/index.html';
  }

  const filePath = path.join(CLIENT_DIR, pathname);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // fallback SPA
        fs.readFile(path.join(CLIENT_DIR, 'index.html'), (fallbackErr, fallbackData) => {
          if (fallbackErr) {
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Erro interno.');
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(fallbackData);
          }
        });
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Erro ao ler arquivo.');
      }
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType =
      {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'text/javascript',
        '.jsx': 'text/javascript',
        '.json': 'application/json',
      }[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  if (req.method === 'POST' && req.url === '/api/login') {
    return handleLogin(req, res);
  }

  if (req.method === 'GET' && req.url === '/api/health') {
    return sendJSON(res, 200, { status: 'ok' });
  }

  return serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Servidor App Fênix pronto em http://localhost:${PORT}`);
});
