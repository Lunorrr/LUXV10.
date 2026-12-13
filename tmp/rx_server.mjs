import http from 'http';
import fs from 'fs';
import path from 'path';

const OUT_DIR = '/tmp/live_bot';
fs.mkdirSync(OUT_DIR, { recursive: true });

let telemetry = [];

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const buf = Buffer.concat(chunks);
    if (url.pathname === '/frame') {
      const name = (url.searchParams.get('name') || 'frame.jpg').replace(/[^a-zA-Z0-9._-]/g, '');
      fs.writeFileSync(path.join(OUT_DIR, name), buf);
      res.writeHead(200);
      res.end('ok');
      return;
    }
    if (url.pathname === '/telemetry') {
      telemetry = JSON.parse(buf.toString('utf8'));
      fs.writeFileSync(path.join(OUT_DIR, 'telemetry.json'), JSON.stringify(telemetry, null, 2));
      res.writeHead(200);
      res.end('ok');
      return;
    }
    res.writeHead(404);
    res.end('not found');
  });
});

server.listen(39111, '127.0.0.1', () => {
  console.log('RX_READY');
});
