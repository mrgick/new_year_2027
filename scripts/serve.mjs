import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const folder = process.argv[2] === 'dist' ? 'dist' : 'src';
const root = resolve(project, folder);
const port = Number(process.env.PORT || 4173);
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.webp':'image/webp', '.mp3':'audio/mpeg', '.json':'application/json; charset=utf-8' };
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let path = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (path !== root && !path.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME(path), 'Cache-Control':'no-store' });
    res.end(await readFile(path));
  } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + ' (' + folder + ')'));
function MIME(path) { return mime[extname(path)] || 'application/octet-stream'; }
