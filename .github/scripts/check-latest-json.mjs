#!/usr/bin/env node
// Checks the updater manifest and the installer signature of a release (stories v0.6 W1 acceptance 4, W4b).
// Node's own Ed25519 only, no dependency. Both minisign forms are handled: "Ed" signs the file, "ED" its BLAKE2b-512.
//
//   check-latest-json.mjs manifest --latest latest.json --sig <setup.exe.sig> --installer <setup.exe> \
//       --tag v0.6.0 --repo owner/name --conf src-tauri/tauri.conf.json [--asset <release asset name>]
//     latest.json: version is the tag, platforms["windows-x86_64"].url is this tag's versioned installer URL,
//     signature is the content of the .sig, and it verifies against the pubkey in --conf.
//
//   check-latest-json.mjs verify --sig <file.sig | base64 text> --file <path> --conf <tauri.conf.json>
//     Only the signature. Exit 0 when it verifies, 1 when it does not.
//
// Exit 1 with one "::error::" line per failed check. Never prints key material or the signature.
import { createHash, createPublicKey, verify } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

function args(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) out[a.slice(2)] = argv[++i];
    else out._.push(a);
  }
  return out;
}

const b64 = (s) => Buffer.from(s.trim(), 'base64');

/** The minisign public key from tauri.conf.json plugins.updater.pubkey: { keyId, key }. */
export function readPubkey(confPath) {
  const conf = JSON.parse(readFileSync(confPath, 'utf8'));
  const pk = conf?.plugins?.updater?.pubkey;
  if (typeof pk !== 'string' || !pk) throw new Error(`no plugins.updater.pubkey in ${confPath}`);
  const lines = b64(pk).toString('utf8').split('\n').filter(Boolean);
  const raw = b64(lines[lines.length - 1]);
  if (raw.length !== 42 || raw.subarray(0, 2).toString('latin1') !== 'Ed') throw new Error('pubkey is not a minisign Ed25519 key');
  return { keyId: raw.subarray(2, 10), key: raw.subarray(10, 42) };
}

/** Parse a Tauri .sig (base64 of a minisign signature file). */
export function parseSig(sigText) {
  const text = b64(sigText).toString('utf8');
  const lines = text.split('\n').map((l) => l.replace(/\r$/, ''));
  if (!lines[0]?.startsWith('untrusted comment:')) throw new Error('signature: no untrusted comment line');
  const raw = b64(lines[1] ?? '');
  if (raw.length !== 74) throw new Error('signature: bad length');
  const alg = raw.subarray(0, 2).toString('latin1');
  if (alg !== 'Ed' && alg !== 'ED') throw new Error(`signature: unknown algorithm ${alg}`);
  const tc = lines[2] ?? '';
  if (!tc.startsWith('trusted comment: ')) throw new Error('signature: no trusted comment line');
  const global = b64(lines[3] ?? '');
  if (global.length !== 64) throw new Error('signature: bad global signature');
  return { alg, keyId: raw.subarray(2, 10), sig: raw.subarray(10, 74), trusted: tc.slice('trusted comment: '.length), global };
}

function edKey(raw) {
  return createPublicKey({ key: { kty: 'OKP', crv: 'Ed25519', x: raw.toString('base64url') }, format: 'jwk' });
}

/** Problems with the signature of `data` against the pubkey (empty list = verified). */
export function verifySig(sigText, data, pub) {
  let s;
  try {
    s = parseSig(sigText);
  } catch (e) {
    return [e.message];
  }
  const bad = [];
  if (!s.keyId.equals(pub.keyId)) bad.push('signature key id does not match the pubkey');
  const key = edKey(pub.key);
  const msg = s.alg === 'ED' ? createHash('blake2b512').update(data).digest() : data;
  if (!verify(null, msg, key, s.sig)) bad.push(`signature (${s.alg}) does not verify the file`);
  if (!verify(null, Buffer.concat([s.sig, Buffer.from(s.trusted, 'utf8')]), key, s.global)) bad.push('trusted comment signature does not verify');
  return bad;
}

const readSigArg = (v) => (existsSync(v) ? readFileSync(v, 'utf8') : v).trim();

function fail(bad) {
  for (const b of bad) console.log(`::error::${b}`);
  process.exit(bad.length ? 1 : 0);
}

function main() {
  const a = args(process.argv.slice(2));
  const cmd = a._[0];
  if (cmd === 'verify') {
    if (!a.sig || !a.file || !a.conf) fail(['usage: verify --sig <sig> --file <path> --conf <tauri.conf.json>']);
    const bad = verifySig(readSigArg(a.sig), readFileSync(a.file), readPubkey(a.conf));
    if (!bad.length) console.log(`signature of ${basename(a.file)} verifies against the pubkey in ${a.conf}`);
    fail(bad);
  }
  if (cmd !== 'manifest') fail(['usage: check-latest-json.mjs manifest|verify ...']);
  for (const k of ['latest', 'sig', 'installer', 'tag', 'repo', 'conf']) if (!a[k]) fail([`missing --${k}`]);

  const bad = [];
  const latest = JSON.parse(readFileSync(a.latest, 'utf8'));
  const version = a.tag.replace(/^v/, '');
  if (latest.version !== version && latest.version !== a.tag) bad.push(`latest.json version ${latest.version} is not the tag ${a.tag}`);
  const win = latest.platforms?.['windows-x86_64'];
  if (!win) bad.push('latest.json has no platforms["windows-x86_64"]');
  const name = basename(a.installer);
  // GitHub stores "Via Libera_0.6.0_x64-setup.exe" as "Via.Libera_0.6.0_x64-setup.exe"; tauri-action writes that URL
  const assetName = a.asset ?? name.replace(/ /g, '.');
  const want = `https://github.com/${a.repo}/releases/download/${a.tag}/${assetName}`;
  if (win && win.url !== want) bad.push(`windows-x86_64 url is ${win.url}, expected ${want}`);
  const sigText = readFileSync(a.sig, 'utf8').trim();
  if (win && (win.signature ?? '').trim() !== sigText) bad.push('windows-x86_64 signature is not the content of the .sig');
  bad.push(...verifySig(sigText, readFileSync(a.installer), readPubkey(a.conf)));
  if (!bad.length) console.log(`latest.json ok: version ${latest.version}, url ${want}, signature verifies against ${a.conf}`);
  fail(bad);
}

main();
