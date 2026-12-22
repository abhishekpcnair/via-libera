// Contrast of the token pairs, read from tokens.css (UI-SPEC 11, D-38): 4.5:1 for text, 3:1 for rings, lines and marks.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/tokens.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const block = (selector: string): Record<string, string> => {
  const at = css.indexOf(selector + ' {');
  if (at < 0) throw new Error('no block ' + selector);
  const body = css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at));
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]!.trim()]));
};
const light = block(':root');
const chosenDark = block(":root[data-theme='dark']");
const systemDark = block(':root:not([data-theme])');

type Tokens = Record<string, string>;
const hex = (t: Tokens, name: string): string => {
  const v = t[name];
  if (!v) throw new Error('no token ' + name);
  const ref = v.match(/^var\((--[\w-]+)\)$/);
  return ref ? hex(t, ref[1]!) : v;
};
const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

const TEXT: [string, string][] = [
  ...['--ground', '--panel', '--panel-2', '--sunk'].flatMap((bg): [string, string][] => [['--ink', bg], ['--ink-2', bg]]),
  ['--ink-3', '--panel'],
  ['--ink', '--verde-w'],
  ['--ink', '--rosso-w'],
  ['--ink', '--giallo-w'],
  ['--ink', '--blu-w'],
  ['--ink-2', '--verde-w'],
  ['--ink-2', '--rosso-w'],
  ['--blu', '--verde-w'],
  ['--blu', '--rosso-w'],
  ['--verde', '--ground'],
  ['--rosso', '--ground'],
  ['--mark-neg-ink', '--mark-neg'],
  ['--btn-fg', '--btn-bg'],
  // the road on Progress
  ['--road-ink', '--asphalt'],
  ['--road-ink-2', '--asphalt'],
];
const GRAPHIC: [string, string][] = [
  ['--line-ctl', '--panel'],
  ['--road-line', '--asphalt'],
];

describe.each([
  ['light', light],
  ['dark', { ...light, ...chosenDark }],
])('contrast, %s', (_name, t) => {
  it.each(TEXT)('%s on %s is at least 4.5:1', (fg, bg) => {
    expect(ratio(hex(t, fg), hex(t, bg))).toBeGreaterThanOrEqual(4.5);
  });
  it.each(GRAPHIC)('%s on %s is at least 3:1', (fg, bg) => {
    expect(ratio(hex(t, fg), hex(t, bg))).toBeGreaterThanOrEqual(3);
  });
});

it('"Same as system" dark has the same values as the chosen dark theme', () => {
  expect(systemDark).toEqual(chosenDark);
});

// Figures have no ground of their own: black outlines and the A/B/C letters beside panels must sit on a light ground in
// both themes (UI-SPEC 11, PRD accessibility: 3:1 for meaningful graphics). The ground is a fixed token, never themed.
describe('figure ground', () => {
  it('--fig-ground is set once, light, and not in either dark block', () => {
    expect(light['--fig-ground']).toMatch(/^#[0-9a-f]{6}$/i);
    expect(chosenDark['--fig-ground']).toBeUndefined();
    expect(systemDark['--fig-ground']).toBeUndefined();
    // black drawing lines keep far more than 3:1 on it
    expect(ratio('#000000', hex(light, '--fig-ground'))).toBeGreaterThanOrEqual(15);
  });

  const rule = (file: string, selector: string): string => {
    const src = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const at = src.indexOf(selector + ' {');
    if (at < 0) throw new Error(`no rule ${selector} in ${file}`);
    return src.slice(at, src.indexOf('}', at));
  };
  it.each([
    ['src/ui/shared/Statement.module.css', '.figBtn'],
    ['src/ui/shared/Statement.module.css', '.img'],
    ['src/ui/shared/Lightbox.module.css', '.big'],
    ['src/ui/screens/Mistakes.module.css', '.thumb'],
    ['src/ui/screens/Mistakes.module.css', '.thumb img'],
  ])('%s %s paints the figure on --fig-ground', (file, selector) => {
    expect(rule(file, selector)).toMatch(/background:\s*var\(--fig-ground\)/);
  });
});
