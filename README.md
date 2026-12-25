**English** · [Italiano](README.it.md)

# Via Libera

A free, offline coach for the Italian driving theory exam (Patente B), in Italian or English.

- Take a short knowledge check, then follow a daily plan that learns from every answer.
- The plan puts weak topics first but keeps your exam goal within reach of the time you have.
- Statements stay in Italian, as in the real exam: 30 true/false statements, 20 minutes, a pass is 3 or fewer errors.

Status: **v1.0.0**, the first stable release (25/12/2026). What changed in each version: [`docs/RELEASE-NOTES.md`](docs/RELEASE-NOTES.md). How it was built and tested: [`docs/FINAL-REPORT.md`](docs/FINAL-REPORT.md).

## Get it

- **Web app**: https://abhishekpcnair.github.io/via-libera/, nothing to install.
- **Windows app**: [download the installer](https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe), always the latest version. It installs for your Windows account only, with no admin rights. It is unsigned, so Edge and Windows SmartScreen warn: in Edge keep the download, and in the blue SmartScreen window click "More info", then "Run anyway". All versions and their notes: [Releases](https://github.com/abhishekpcnair/via-libera/releases). It checks for a new version once a day, never during a session. Details and how each claim is tested: [`docs/WINDOWS.md`](docs/WINDOWS.md).

### What to expect from the web app

- Open the link in Edge or Chrome. The first visit downloads the app, the questions and the figures (about 5 MB); after that it works without internet.
- To install it: Help, then "Get the Windows app", then "Install", or the browser menu (in Edge: Apps, then "Install Via Libera"). It then opens in its own window.
- Your progress is kept in that browser profile only. Save a copy in Settings now and then; clearing the browser's data deletes it.
- The app makes no requests to other sites: no ads, no analytics, no fonts or scripts from elsewhere.
- Help, About, Licences and Privacy pages are inside the app, in English and Italian.

## Privacy

Your progress stays on your device. No account, no tracking, and no server of ours stores your data. A backup is a file you save and keep yourself.

In the web app your progress lives in the browser's site data. Clearing the site data, or the browser's history with "cookies and site data", deletes it for good. Save a copy now and then (Settings, "Save a copy") and keep the file: "Restore from a copy" brings it back, in the web app or the Windows app.
The web app's files are served by GitHub Pages. Like any web host, GitHub sees your internet address when the files download. It never receives your answers.

## Develop

Needs Node 22.

```sh
npm ci
npm run dev         # start the app locally
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm test            # Vitest: model, store, calibration
npm run build       # production build in dist/
npm run e2e         # Playwright journeys
npm run content     # rebuild content/ from the question bank
```

Layout: `src/model` (learning engine), `src/store` (on-device storage and backup), `src/ui`, `src/i18n`, `content/` (questions, figures, help text), `docs/` (plan, PRD, designs, decisions).

## Attribution

- Questions: the Italian Ministry's official Patente B question list.
- Figures: original drawings made for this project with AI help.
- Question data from [Ed0ardo/QuizPatenteB](https://github.com/Ed0ardo/QuizPatenteB) (MIT), see `content/LICENSE-QuizPatenteB` and `content/SOURCES.md`.
- The help text (meanings, explanations, notes, word help) was written with AI help and checked on samples. Help text and figures can contain errors. The ministry text is the authority.

Via Libera is **not affiliated with** the Italian Ministry of Infrastructure and Transport (Ministero delle Infrastrutture e dei Trasporti).

Problems, wrong explanations or takedown requests: open a [GitHub issue](https://github.com/abhishekpcnair/via-libera/issues).

## Licence

Code: MIT, see `LICENSE`. Question data: see `content/LICENSE-QuizPatenteB`.
