# First visit on a phone: "Preparo le figure…" (D-65)

FE, BE and Tester report, 24/12/2026, branch `w8/figs` from `main` at `c9f41c1` (v0.6.2).

## The report

A learner on a phone (Reddit) was stuck on "Preparo le figure…" and asked for a loading bar, to tell loading from stuck.

## Cause

- D-31 held "Begin" until the service worker controlled the page (`figuresReady()`, 2-minute cap). The line under it was fixed text with no progress.
- The precache is 461 manifest entries, 458 distinct files, 5.0 MB: 414 figures (1.9 MB), 9 language files (2.4 MB), `quiz.json` (0.9 MB), the JS bundle (0.5 MB), fonts, icons and licence texts.
- Workbox fills it **one request at a time** (`PrecacheController.install` awaits each URL in turn), with `cache: 'reload'`, so the HTTP cache does not help. The wait is about 458 round trips plus the bytes: at 150 ms a request that is over a minute from latency alone.
- One failed request rejects the install and the worker goes `redundant`. No `controllerchange` ever comes, so the static line stayed until the 2-minute cap. After the cap Today said "Ready to use without internet." when nothing was ready.

## Method

Chromium 1140 (the cached build, D-26) with the Playwright device profiles Pixel 5 and iPhone 13 (viewport, touch, user agent). WebKit is not on this machine and was not downloaded. The network was shaped by a small proxy in front of `vite preview`, because a page-level CDP throttle does not reach the service worker's requests: (a) 150 ms a request, 400 KB/s; (b) 400 ms a request, 50 KB/s (about slow 3G); (c) 50 ms a request, one figure answering 500. Each run is a fresh profile, Welcome in English, Setup's skip path, then the check intro, sampled every few seconds.

## Before (v0.6.2 code)

| Case | "Begin" enabled | Precache | What the learner saw |
|---|---|---|---|
| (a) Pixel 5, 150 ms | 111 s | full at 111 s | "Getting the pictures ready…" for 111 s |
| (b) iPhone 13, slow | 134 s (the cap) | 239 of 458 files at 137 s, still installing | the same line for over 2 minutes, then "Begin" with the app not saved |
| (c) Pixel 5, one figure 500 | 124 s (the cap) | install `redundant` at about 55 s, 441 files left in the cache | the same line for 2 minutes, though nothing was loading for the last 65 s |

DEF-44 had measured 70 s on a desktop first visit from the same cause.

## After (`w8/figs`)

| Case | "Begin" enabled | What the learner sees |
|---|---|---|
| (a) | at once (with the intro) | a bar and "Saving the app for use without internet: n of 458 files.", "You can begin now…"; the bar goes when the worker takes over (about 113 to 134 s here) |
| (b) | at once | the bar moves from the first seconds (10, 12, 13, 18, 21 files…); "Saving is slow or has stopped…" when one large file takes over 15 s |
| (c) | at once | the bar until the failure, then at once "The app could not be saved for use without internet. You can begin anyway… ready later, after you open the app again." |

The check runs in all three, with its figures from the network.

## Tests

- `src/platform/offline.test.ts`: manifest and cache counts, the 15 s stall clock, ready, redundant, a newer worker, a worker gone, a blocked registration.
- `tests/ui/first-run.test.tsx` (Check: "Begin" at once, the bar's ARIA values, every line in EN and IT) and `tests/ui/daily.test.tsx` (Today: never "Ready" after a failure).
- `tests/e2e/figures-load.spec.ts`: Pixel 5 normal, iPhone 13 slow, Pixel 5 with one failing figure. Passed 3 runs of 3 locally (`--repeat-each 3`).

## Still open

- The sequential precache is the real cost on phones. A few parallel requests (or fewer, larger files) would cut the first fill several times. Owner BE.
- Retry once in the same visit after a failed install (the browser now retries on the next visit). Owner BE.
- A run on a real phone in Italy, and on WebKit (iOS Safari), by the Tester.

## Check results on `w8/figs`

- Typecheck, lint, `check-i18n --strict` (554 keys, 0 warnings) and the `VL_RELEASE=1` build (461 entries, 5018 KiB): pass.
- Vitest: 720 pass, 8 skipped, 1 fail: the stress timing test, twice in the full run at a load average near 50 (6.7 s against 1.5 s). It passes alone (replay 1309 ms) and touches no file changed here.
- Playwright, full suite against this build on its own preview port: 44 pass, 3 fail. The 3 are in `windows-app.spec.ts` (About "Version 0.6.1 is ready." in EN and IT, and the B1 retry case), and they fail the same way when run alone. Their updater stub offers 0.6.1, which is not newer than the 0.6.2 build, so the M13 rule (D-60) hides it. That predates this branch (the version moved to 0.6.2 in `14e51be`) and touches no file changed here. The stub needs a version above the build's. Owner: Tester.
