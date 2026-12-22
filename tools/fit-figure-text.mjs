/* global document -- the evaluate callbacks run in the page */
// Gives every figure text a fixed width, so a figure looks the same whatever sans-serif font the system has.
// An SVG shown through <img> cannot use the app's own fonts, so "sans-serif" falls back to the OS font; a wide
// one (DejaVu Sans Bold) pushed hours and distances over the symbols next to them. Each <text> without a
// textLength is measured in Chromium with the bundled Archivo (a normal-width grotesque, the width the figures
// were drawn for) and gets textLength + lengthAdjust="spacingAndGlyphs", as 124.svg and 125.svg already had.
//
//   node tools/fit-figure-text.mjs           write the widths into content/fig/*.svg
//   node tools/fit-figure-text.mjs --check   change nothing; list texts that leave their panel or touch a shape
//
// tests/e2e/figure-text.spec.ts runs the same check on every build.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { figureTextFaults, figurePage } from './figure-text-check.mjs';

const dir = 'content/fig';
const checkOnly = process.argv.includes('--check');
const executablePath =
  process.env.PW_CHROMIUM_PATH ?? join(homedir(), '.cache/ms-playwright/chromium-1140/chrome-linux/chrome');
const browser = await chromium.launch({ executablePath });
const page = await browser.newPage();

let changed = 0;
let texts = 0;
const faults = [];
for (const name of readdirSync(dir).filter((f) => f.endsWith('.svg')).sort((a, b) => parseInt(a) - parseInt(b))) {
  const path = join(dir, name);
  let svg = readFileSync(path, 'utf8');
  if (!svg.includes('<text')) continue;
  if (!checkOnly) {
    await page.setContent(figurePage(svg, 'archivo'));
    await page.evaluate(() => document.fonts.ready);
    const widths = await page.evaluate(() =>
      [...document.querySelectorAll('svg text')].map((el) =>
        el.hasAttribute('textLength') ? null : Math.round(el.getComputedTextLength() * 10) / 10,
      ),
    );
    let i = 0;
    const next = svg.replace(/<text\b([^>]*)>/g, (tag, attrs) => {
      const w = widths[i++];
      if (w == null) return tag;
      texts++;
      return `<text${attrs} textLength="${w}" lengthAdjust="spacingAndGlyphs">`;
    });
    if (next !== svg) {
      writeFileSync(path, next);
      svg = next;
      changed++;
    }
  }
  for (const font of ['archivo', 'wide']) {
    await page.setContent(figurePage(svg, font));
    await page.evaluate(() => document.fonts.ready);
    for (const f of await page.evaluate(figureTextFaults)) faults.push(`${name} [${font}] ${f.key} ${f.detail}`);
  }
}
await browser.close();
if (!checkOnly) console.log(`fit-figure-text: ${texts} texts in ${changed} figures given a fixed width`);
console.log(faults.length ? faults.join('\n') : 'fit-figure-text: every figure text sits inside its panel');
process.exitCode = faults.length ? 1 : 0;
