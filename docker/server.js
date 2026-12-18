import express from 'express';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = process.env.PORT || 8080;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const pkg = JSON.parse(readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
const APP_VERSION = pkg.version || 'v1.0.0';

let requestCount = 0;
let errorCount = 0;

app.use((req, res, next) => {
  requestCount += 1;
  res.once('finish', () => {
    if (res.statusCode >= 500) errorCount += 1;
  });
  next();
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: APP_VERSION });
});

app.get('/metrics', (req, res) => {
  res.type('text/plain; version=0.0.4; charset=utf-8');
  res.send(`
# HELP http_requests_total Total HTTP requests
# TYPE http_requests_total counter
http_requests_total ${requestCount}
# HELP http_errors_total Total 5xx errors
# TYPE http_errors_total counter
http_errors_total ${errorCount}
  `.trim());
});

app.use(express.static(path.join(__dirname, 'dist')));

app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}, version ${APP_VERSION}`);
});