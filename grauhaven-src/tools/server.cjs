// Kleiner statischer Server: liefert den fertigen Build unter demselben Unterpfad wie GitHub Pages aus.
// Aufruf: node tools/server.cjs [port] [ordner]   → http://localhost:8090/Gaming-Gang/grauhaven/
const http = require('http'); const fs = require('fs'); const path = require('path');
const port = Number(process.argv[2] || 8090); const root = path.resolve(process.argv[3] || path.join(__dirname, '..', '..', 'grauhaven'));
const PRE = '/Gaming-Gang/grauhaven/';
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  let u = decodeURIComponent((req.url || '/').split('?')[0]);
  if (u === '/' || u === PRE.slice(0, -1)) { res.writeHead(302, { Location: PRE }); res.end(); return; }
  if (!u.startsWith(PRE)) { res.writeHead(404); res.end('nicht gefunden'); return; }
  let f = path.join(root, u.slice(PRE.length)); if (!f.startsWith(root)) { res.writeHead(403); res.end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); res.end('nicht gefunden'); return; }
    res.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(buf);
  });
}).listen(port, () => console.log('bereit: http://localhost:' + port + PRE));
