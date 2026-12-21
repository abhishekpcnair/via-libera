// Serves content/ at <base>content/ in dev and preview, and emits it into dist/content/ on build.
// Files are emitted as bundle assets (generateBundle), so vite-plugin-pwa sees them for precaching.
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Connect, Plugin } from 'vite';

const DIR = fileURLToPath(new URL('./content', import.meta.url));
const TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function middleware(base: string): Connect.NextHandleFunction {
  const prefix = `${base.replace(/\/?$/, '/')}content/`;
  return (req, res, next) => {
    const url = decodeURIComponent((req.url ?? '').split('?')[0]);
    if (!url.startsWith(prefix)) return next();
    const file = resolve(DIR, url.slice(prefix.length));
    if (!file.startsWith(DIR + sep) || !existsSync(file) || !statSync(file).isFile()) return next();
    res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(res);
  };
}

export function contentPlugin(): Plugin {
  let base = '/';
  return {
    name: 'via-libera-content',
    configResolved(config) {
      base = config.base;
    },
    configureServer(server) {
      server.middlewares.use(middleware(base));
    },
    generateBundle() {
      const files = walk(DIR);
      if (!files.length) this.warn('content/ is empty; run "npm run content" first');
      for (const p of files) {
        const rel = relative(DIR, p).split(sep).join('/');
        this.emitFile({ type: 'asset', fileName: `content/${rel}`, source: readFileSync(p) });
      }
    },
  };
}
