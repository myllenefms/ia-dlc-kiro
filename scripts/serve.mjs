// Zero-dependency static server for local development only.
// Binds to loopback (127.0.0.1): the game is reachable only from this machine.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT ?? 8080);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.wav': 'audio/wav',
  '.json': 'application/json; charset=utf-8',
};

/** Maps a request URL to a file inside ROOT, or null if it is outside ROOT,
 *  hidden (.git, .kiro) or not an allowed file type. */
export function resolveSafe(url) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  if (pathname.split('/').some((part) => part.startsWith('.'))) return null;
  const file = resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + sep) || !TYPES[extname(file)]) return null;
  return file;
}

export const server = createServer(async (req, res) => {
  const file = req.method === 'GET' ? resolveSafe(req.url) : null;
  if (!file) {
    res.writeHead(404).end('Not found');
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)], 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(PORT, HOST, () => console.log(`Flappy Kiro: http://${HOST}:${PORT}`));
}
