// Figure text (PRD "Content accuracy", D-43, D-47): an SVG shown through <img> cannot use the app's fonts, so its
// "sans-serif" is whatever the system has. Every figure text has a fixed width (textLength), and in Chromium no text
// leaves the shape it sits on or runs into another shape or text, in the bundled Archivo, the system font and the wide
// DejaVu Sans. The few hits of the coarse box test that are drawn so on purpose are listed, with a reason, in
// figure-text-reviewed.json; a new hit fails until it is fixed or reviewed.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { figurePage, figureTextFaults } from '../../tools/figure-text-check.mjs';

const dir = 'content/fig';
const figures = readdirSync(dir)
  .filter((f) => f.endsWith('.svg'))
  .map((name) => ({ name, svg: readFileSync(`${dir}/${name}`, 'utf8') }))
  .filter((f) => f.svg.includes('<text'));
const reviewed = new Set(
  (JSON.parse(readFileSync('tests/e2e/figure-text-reviewed.json', 'utf8')) as { fault: string }[]).map((r) => r.fault),
);

test('every figure text has a fixed width', () => {
  const loose = figures.flatMap(({ name, svg }) =>
    [...svg.matchAll(/<text\b[^>]*>/g)]
      .filter(([tag]) => !/\btextLength="[\d.]+"/.test(tag) || !/\blengthAdjust="spacingAndGlyphs"/.test(tag))
      .map(([tag]) => `${name}: ${tag}`),
  );
  expect(loose).toEqual([]);
});

for (const font of ['archivo', 'system', 'wide'] as const) {
  test(`figure text stays inside its panel (${font} font)`, async ({ page }) => {
    const faults: string[] = [];
    for (const { name, svg } of figures) {
      await page.setContent(figurePage(svg, font));
      await page.evaluate(() => document.fonts.ready);
      for (const f of await page.evaluate(figureTextFaults)) {
        if (!reviewed.has(`${name} ${f.key}`)) faults.push(`${name} ${f.key} ${f.detail}`);
      }
    }
    expect(faults).toEqual([]);
  });
}

test('a text drawn too wide is caught', async ({ page }) => {
  // the blocker of the wave 2 capture: 964's hours in a wide font, over the cross and out of the panel
  const svg = readFileSync(`${dir}/964.svg`, 'utf8').replace(/ textLength="[\d.]+"/, ' textLength="190"');
  await page.setContent(figurePage(svg, 'system'));
  const keys = (await page.evaluate(figureTextFaults)).map((f) => f.key);
  expect(keys).toEqual(expect.arrayContaining(['"8,00 - 20,00" leaves its panel', '"8,00 - 20,00" overlaps a <path>']));
});
