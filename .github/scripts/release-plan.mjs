#!/usr/bin/env node
// The release plan (release.yml `meta`, D-26, D-54 as amended by D-59): which jobs a tag runs.
//   node .github/scripts/release-plan.mjs --tag v0.6.1 --pkg 0.6.1 --releases releases.json [--tauri true] [--proof-again true]
// releases.json is `gh release list --json tagName,isDraft,isPrerelease`. Prints key=value lines for $GITHUB_OUTPUT.
//
// Rules:
// - pages: tags from v0.5.0 without -rc.
// - windows: tags from v0.6.0, when src-tauri/tauri.conf.json exists.
// - rehearsal (update-rehearsal): on every -rc tag, and on every other Windows tag while no published release of
//   its major.minor exists yet (published = not a draft, not a pre-release). A failed x.y.0 therefore does not cost the
//   rehearsal: the next patch rehearses again until one release of the minor is out (w5-r1 qa B5).
// - proof (update-proof): on the first Windows tag (not -rc) after the first published release of its major.minor:
//   exactly one published release of the minor exists and it is not this tag. A failed proof tag is fixed forward and
//   the next patch proves again while no second release of the minor has been published; after that only with the
//   repo variable VL_UPDATE_PROOF=true (D-54). The proof starts from that published release.
// - proof across minors (D-87): on a Windows tag (not -rc) while no release of its major.minor is published, the proof
//   also runs from the newest published release of an older version, so the first release of a new minor or major
//   (v1.0.0 from 0.9.1) is proven to reach the learners who have the old one. The rehearsal still runs.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** -1, 0 or 1, comparing dotted numbers ("0.6.10" > "0.6.9"). */
function cmp(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d < 0 ? -1 : 1;
  }
  return 0;
}

/**
 * @param {{ tag: string, pkg: string, releases: Array<{ tagName: string, isDraft?: boolean, isPrerelease?: boolean }>,
 *   tauri?: boolean, proofAgain?: boolean }} o
 */
export function plan(o) {
  const v = o.tag.replace(/^v/, '');
  if (o.pkg !== v) return { error: `tag ${o.tag} does not match package.json version ${o.pkg}` };
  const m = /^(\d+)\.(\d+)\.(\d+)(-.*)?$/.exec(v);
  if (!m) return { error: `tag ${o.tag} is not vX.Y.Z or vX.Y.Z-suffix` };
  const [, major, minor, patch, suffix = ''] = m;
  const core = `${major}.${minor}.${patch}`;
  const rc = /-rc/.test(suffix);
  const pages = cmp(core, '0.5.0') >= 0 && !rc;
  const windows = o.tauri !== false && cmp(core, '0.6.0') >= 0;
  const published = (o.releases ?? [])
    .filter((r) => !r.isDraft && !r.isPrerelease)
    .map((r) => r.tagName.replace(/^v/, ''))
    .filter((t) => /^\d+\.\d+\.\d+$/.test(t) && t !== v && t.startsWith(`${major}.${minor}.`))
    .sort(cmp);
  const older = (o.releases ?? [])
    .filter((r) => !r.isDraft && !r.isPrerelease)
    .map((r) => r.tagName.replace(/^v/, ''))
    .filter((t) => /^\d+\.\d+\.\d+$/.test(t) && cmp(t, core) < 0 && !t.startsWith(`${major}.${minor}.`))
    .sort(cmp);
  const out = { version: v, pages, windows, rehearsal: false, rehearsal_to: '', proof: false, proof_from: '', note: '' };
  if (!windows) return out;
  if (rc || published.length === 0) {
    out.rehearsal = true;
    out.rehearsal_to = `${major}.${minor}.${Number(patch) + 1}${suffix}`;
  }
  if (!rc && published.length === 0 && older.length > 0) {
    out.proof = true;
    out.proof_from = older[older.length - 1];
  }
  if (!rc && published.length > 0) {
    const from = published[published.length - 1];
    if (cmp(from, core) >= 0) out.note = `published ${from} is not older than ${core}: update-proof skipped`;
    else if (published.length === 1 || o.proofAgain) {
      out.proof = true;
      out.proof_from = from;
    }
  }
  if (!out.rehearsal && !out.proof) out.note ||= `${published.length} published release(s) of ${major}.${minor}: no rehearsal, no proof`;
  return out;
}

function main(argv) {
  const arg = (k) => {
    const i = argv.indexOf(`--${k}`);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const file = arg('releases');
  const releases = file ? JSON.parse(readFileSync(file, 'utf8') || '[]') : [];
  const r = plan({
    tag: arg('tag') ?? '',
    pkg: arg('pkg') ?? '',
    releases,
    tauri: arg('tauri') !== 'false',
    proofAgain: arg('proof-again') === 'true',
  });
  if (r.error) {
    console.error(`::error::${r.error}`);
    process.exit(1);
  }
  if (r.note) console.error(`::notice::${r.note}`);
  for (const k of ['version', 'pages', 'windows', 'rehearsal', 'rehearsal_to', 'proof', 'proof_from']) console.log(`${k}=${r[k]}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2));
