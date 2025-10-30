// Simple static file server using Node (no dependencies)
// Usage: node serve.js [port]
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const root = path.resolve(__dirname);
const port = parseInt(process.env.PORT || process.argv[2] || '8000', 10);

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif'
};

function sendFile(res, filepath){
  fs.readFile(filepath, (err, data) => {
    if (err) { res.statusCode = 500; res.end('Server error'); return; }
    const ext = path.extname(filepath).toLowerCase();
    res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  try {
    const parsed = url.parse(req.url);
    let pathname = decodeURIComponent(parsed.pathname);
    if (pathname === '/' || pathname === '') pathname = '/index.html';
    // Prevent path traversal
    const safePath = path.normalize(path.join(root, pathname));
    if (!safePath.startsWith(root)) { res.statusCode = 403; res.end('Forbidden'); return; }

    if (fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
      sendFile(res, safePath);
    } else {
      // If not found, try index.html fallback for single-page apps
      const index = path.join(root, 'index.html');
      if (fs.existsSync(index)) {
        sendFile(res, index);
      } else {
        res.statusCode = 404; res.end('Not found');
      }
    }
  } catch (e) { res.statusCode = 500; res.end('Server error'); }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Serving ${root}`);
  console.log(`Open in browser: http://127.0.0.1:${port}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => { console.log('\nStopping server'); server.close(() => process.exit(0)); });
