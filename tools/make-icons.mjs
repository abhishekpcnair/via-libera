#!/usr/bin/env node
// Web app icons (PLAN v0.5): renders the road-strip icon of src-tauri/icons/source.svg to the PNGs the manifest
// lists, plus a maskable variant (full-bleed ground, road inside the safe zone). Output is committed under public/icons.
// Usage: PW_LOCAL=1 node tools/make-icons.mjs   (needs the Playwright Chromium)
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'public', 'icons');

const road = `
  <path d="M392 32 L632 32 L792 992 L232 992 Z" fill="#2E3338"/>
  <path d="M392 32 L232 992" stroke="#F4F1E8" stroke-width="28" fill="none"/>
  <path d="M632 32 L792 992" stroke="#F4F1E8" stroke-width="28" fill="none"/>
  <rect x="496" y="96" width="32" height="120" rx="8" fill="#F2C230"/>
  <rect x="490" y="300" width="44" height="150" rx="10" fill="#F2C230"/>
  <rect x="482" y="540" width="60" height="180" rx="12" fill="#F2C230"/>
  <rect x="472" y="810" width="80" height="182" rx="14" fill="#F2C230"/>`;

// "any": the same drawing as the Windows app icon (rounded square, road to the edges)
const any = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <clipPath id="c"><rect x="32" y="32" width="960" height="960" rx="200"/></clipPath>
  <rect x="32" y="32" width="960" height="960" rx="200" fill="#1F5F4A"/>
  <g clip-path="url(#c)">${road}</g>
</svg>
`;
// maskable: the ground fills the square; the road sits inside the central 80% safe zone
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="#1F5F4A"/>
  <g transform="translate(512 512) scale(0.7) translate(-512 -512)">${road}</g>
</svg>
`;

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'icon.svg'), any);

const local = process.env.PW_LOCAL === '1';
const browser = await chromium.launch(
  local ? { executablePath: join(homedir(), '.cache/ms-playwright/chromium-1140/chrome-linux/chrome') } : {},
);
const page = await browser.newPage();
const shots = [
  ['icon-192.png', any, 192],
  ['icon-512.png', any, 512],
  ['maskable-512.png', maskable, 512],
  ['apple-touch-icon.png', maskable, 180],
];
for (const [name, svg, size] of shots) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`,
  );
  await page.screenshot({ path: join(OUT, name), omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  console.log(`public/icons/${name} ${size}x${size}`);
}
await browser.close();
