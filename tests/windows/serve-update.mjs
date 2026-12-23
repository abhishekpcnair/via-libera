// Local update server for update-rehearsal (W4a): serves one folder on http://127.0.0.1:8787/ (D-54).
//   node tests/windows/serve-update.mjs <folder>
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, join } from 'node:path';

const dir = process.argv[2];
if (!dir || !existsSync(dir)) throw new Error('usage: serve-update.mjs <folder>');
createServer((req, res) => {
  const name = basename(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname));
  const file = join(dir, name);
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  if (!name || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  const type = name.endsWith('.json') ? 'application/json' : 'application/octet-stream';
  res.writeHead(200, { 'content-type': type, 'content-length': statSync(file).size, 'cache-control': 'no-store' });
  createReadStream(file).pipe(res);
}).listen(8787, '127.0.0.1', () => console.log(`serving ${dir} on http://127.0.0.1:8787/`));
