import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApiRequest } from './apiHandler.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3000);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const ROUTE_ALIASES = {
  '/': 'index.html',
  '/company': 'company.html',
  '/hotel': 'hotel.html',
  '/menu': 'menu.html',
};

const server = http.createServer(async (req, res) => {
  const handled = await handleApiRequest(req, res);
  if (handled) return;

  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const cleanPath = reqUrl.pathname;
  const targetRel = ROUTE_ALIASES[cleanPath] || cleanPath.replace(/^\/+/, '');
  const resolved = path.resolve(DIST_DIR, targetRel);

  // Prevent path traversal
  if (!resolved.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let fileToServe = resolved;
  if (!fs.existsSync(fileToServe) || fs.statSync(fileToServe).isDirectory()) {
    const htmlCandidate = `${fileToServe}.html`;
    if (fs.existsSync(htmlCandidate)) {
      fileToServe = htmlCandidate;
    } else {
      fileToServe = path.join(DIST_DIR, 'index.html');
    }
  }

  try {
    const ext = path.extname(fileToServe).toLowerCase();
    const content = fs.readFileSync(fileToServe);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end('Not found. Run "npm run build" first.');
  }
});

server.listen(PORT, () => {
  console.log(`Dark Fox multi-page server & internal API running at http://localhost:${PORT}`);
  console.log(`  Portal:            http://localhost:${PORT}/`);
  console.log(`  Company Dashboard: http://localhost:${PORT}/company.html`);
  console.log(`  Hotel Dashboard:   http://localhost:${PORT}/hotel.html`);
  console.log(`  User QR Menu:      http://localhost:${PORT}/menu.html`);
  console.log(`  Internal API:      http://localhost:${PORT}/api/health`);
});
