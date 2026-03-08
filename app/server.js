const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3300;
const ROOT = path.join(__dirname, '..');

const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  // API: list all designs
  if (req.url === '/api/designs') {
    const indexPath = path.join(ROOT, 'collection', 'index.json');
    const data = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(data));
  }

  // API: get design source code
  if (req.url.startsWith('/api/code/')) {
    const designFile = req.url.replace('/api/code/', '');
    const filePath = path.join(ROOT, 'designs', designFile);
    if (fs.existsSync(filePath)) {
      const code = fs.readFileSync(filePath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end(code);
    }
    res.writeHead(404);
    return res.end('Not found');
  }

  // Serve static files
  let filePath = req.url === '/' ? '/app/index.html' : req.url;
  const fullPath = path.join(ROOT, filePath);

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath);
    const mime = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    return res.end(fs.readFileSync(fullPath));
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`\n  MY ELEMENT — Design Gallery`);
  console.log(`  Running at: http://localhost:${PORT}\n`);
});
