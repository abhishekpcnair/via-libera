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

/**
 * Release guards on the content pack: every chapter has a distinct English name in lang/en/topics.json (D-18), and no
 * statement starts with a lower-case letter (a sign the source extraction lost its first word). Returns the problem.
 */
export function checkContent(dir = DIR): string | null {
  const quizFile = join(dir, 'quiz.json');
  if (!existsSync(quizFile)) return null;
  const quiz = JSON.parse(readFileSync(quizFile, 'utf8')) as { chapters: unknown[]; q: unknown[][] };
  const topicsFile = join(dir, 'lang', 'en', 'topics.json');
  const names: unknown = existsSync(topicsFile) ? JSON.parse(readFileSync(topicsFile, 'utf8')) : null;
  const ok =
    Array.isArray(names) &&
    names.length === quiz.chapters.length &&
    names.every((n) => typeof n === 'string' && n.trim() !== '') &&
    new Set((names as string[]).map((n) => n.trim().toLowerCase())).size === names.length;
  if (!ok) return `content/lang/en/topics.json must hold ${quiz.chapters.length} distinct English chapter names`;
  // D-17: a release never ships without the date of the SME's last ministry list check
  if (process.env.VL_RELEASE === '1') {
    const mf = join(dir, 'manifest.json');
    const m = existsSync(mf) ? (JSON.parse(readFileSync(mf, 'utf8')) as { listCheckedOn?: unknown }) : {};
    if (typeof m.listCheckedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(m.listCheckedOn))
      return 'content/manifest.json has no listCheckedOn: add content/list-check.json (SME, D-17) and run "npm run content"';
  }
  const lower = quiz.q.filter((r) => typeof r[1] === 'string' && /^\p{Ll}/u.test(r[1])).map((r) => String(r[5]));
  if (lower.length) return `statements start with a lower-case letter (first word lost?): ${lower.join(', ')}`;
  return null;
}

function middleware(base: string): Connect.NextHandleFunction {
  const prefix = `${base.replace(/\/?$/, '/')}content/`;
  return (req, res, next) => {
    const url = decodeURIComponent((req.url ?? '').split('?')[0] ?? '');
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
      else {
        const problem = checkContent();
        if (problem) this.error(problem);
      }
      for (const p of files) {
        const rel = relative(DIR, p).split(sep).join('/');
        this.emitFile({ type: 'asset', fileName: `content/${rel}`, source: readFileSync(p) });
      }
    },
  };
}
