/* global document, Node -- figureTextFaults runs in the page (page.evaluate) */
// Shared by tools/fit-figure-text.mjs and tests/e2e/figure-text.spec.ts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const fontDir = 'node_modules/@fontsource/archivo/files';
let faces = null;
function archivoFaces() {
  if (faces) return faces;
  faces = [400, 700]
    .map((w) => {
      const data = readFileSync(join(fontDir, `archivo-latin-${w}-normal.woff2`)).toString('base64');
      return `@font-face{font-family:VLRef;font-weight:${w};src:url(data:font/woff2;base64,${data}) format('woff2')}`;
    })
    .join('');
  return faces;
}

// font 'archivo': every text in the bundled Archivo (the width the figures are fitted to).
// font 'system': the SVG as written, so "sans-serif" is whatever the system gives (DejaVu Sans on Linux).
// font 'wide': DejaVu Sans forced, the widest common fallback, where it is installed.
export function figurePage(svg, font) {
  const force =
    font === 'archivo'
      ? `${archivoFaces()} svg text, svg tspan{font-family:VLRef !important}`
      : font === 'wide'
        ? `svg text, svg tspan{font-family:'DejaVu Sans' !important}`
        : '';
  return `<!doctype html><html><head><style>body{margin:0}${force}</style></head><body>${svg}</body></html>`;
}

// Runs in the page (passed to page.evaluate, so it must not use anything from this module).
// Returns one fault per text that leaves the smallest shape it sits on, or touches another shape or text:
// { key, detail }. The key has no coordinates, so a fault can be matched across fonts and listed as reviewed.
export function figureTextFaults() {
  const svg = document.querySelector('svg');
  const vb = svg.viewBox.baseVal;
  const scale = 4;
  svg.style.width = `${vb.width * scale}px`;
  svg.style.height = `${vb.height * scale}px`;
  const origin = svg.getBoundingClientRect();
  const tol = 0.6; // user units
  const gap = 3; // clear space a text keeps on its left and right, to the panel edge and to a symbol beside it
  const box = (r) => ({
    l: (r.left - origin.left) / scale,
    t: (r.top - origin.top) / scale,
    r: (r.right - origin.left) / scale,
    b: (r.bottom - origin.top) / scale,
  });
  const hidden = (el) => el.closest('defs, clipPath, mask, symbol, marker, pattern, title') !== null;
  // a rotated or skewed element has an axis box larger than its ink, so it is left out of the box test
  const turned = (el) => {
    const m = el.getCTM();
    return Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6;
  };
  const shapes = [...svg.querySelectorAll('rect, circle, ellipse, path, polygon, polyline, line')]
    .filter((el) => !hidden(el) && !turned(el))
    .map((el) => ({ el, b: box(el.getBoundingClientRect()) }))
    .filter(({ b }) => b.r - b.l > 0 || b.b - b.t > 0);
  const area = (b) => (b.r - b.l) * (b.b - b.t);
  const texts = [...svg.querySelectorAll('text')]
    .filter((el) => !turned(el))
    .map((el) => {
      const raw = box(el.getBoundingClientRect());
      // the em box is taller than the ink of capitals and digits (keep the cap-height band), and each glyph
      // advance carries a little side bearing
      const h = raw.b - raw.t;
      const side = 0.05 * h;
      return { el, b: { l: raw.l + side - gap, r: raw.r - side + gap, t: raw.t + 0.2 * h, b: raw.b - 0.14 * h } };
    });
  const inside = (a, p) => a.l >= p.l - tol && a.r <= p.r + tol && a.t >= p.t - tol && a.b <= p.b + tol;
  const overlap = (a, o) =>
    Math.min(a.r, o.r) - Math.max(a.l, o.l) > tol && Math.min(a.b, o.b) - Math.max(a.t, o.t) > tol;
  const label = (t) => `"${t.el.textContent.trim()}"`;
  const fmt = (b) => `[${b.l.toFixed(1)}..${b.r.toFixed(1)} x ${b.t.toFixed(1)}..${b.b.toFixed(1)}]`;
  const out = [];
  for (const t of texts) {
    const cx = (t.b.l + t.b.r) / 2;
    const cy = (t.b.t + t.b.b) / 2;
    const holds = (s) => s.b.l <= cx && cx <= s.b.r && s.b.t <= cy && cy <= s.b.b && area(s.b) > area(t.b);
    const containers = shapes.filter(holds).sort((a, b) => area(a.b) - area(b.b));
    const panel = containers[0];
    // a text on the bare background (a label beside a sign) has no panel to leave
    if (panel && !inside(t.b, panel.b)) {
      out.push({ key: `${label(t)} leaves its panel`, detail: `${fmt(t.b)} panel ${fmt(panel.b)}` });
    }
    const touched = new Set();
    for (const s of shapes) {
      if (holds(s) || !overlap(t.b, s.b)) continue;
      const key = `${label(t)} overlaps a <${s.el.tagName}>`;
      if (touched.has(key)) continue;
      touched.add(key);
      out.push({ key, detail: `${fmt(t.b)} shape ${fmt(s.b)}` });
    }
    for (const o of texts) {
      if (o !== t && o.el.compareDocumentPosition(t.el) & Node.DOCUMENT_POSITION_PRECEDING && overlap(t.b, o.b)) {
        out.push({ key: `${label(t)} overlaps text ${label(o)}`, detail: `${fmt(t.b)} text ${fmt(o.b)}` });
      }
    }
  }
  return out;
}
