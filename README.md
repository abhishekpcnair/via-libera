**English** · [Italiano](README.it.md)

# Via Libera

A free, offline coach for the Italian driving theory exam (Patente B), in Italian or English.

- Take a short knowledge check, then follow a daily plan that learns from every answer.
- The plan puts weak topics first but keeps your exam goal within reach of the time you have.
- Statements stay in Italian, as in the real exam: 30 true/false statements, 20 minutes, a pass is 3 or fewer errors.

Status: early development (v0.0). See `docs/PLAN.md`.

## Get it

- **Web app**: https://abhishekpcnair.github.io/via-libera/ (coming with v0.5; installable from Edge or Chrome)
- **Windows app**: download from [Releases](https://github.com/abhishekpcnair/via-libera/releases) (coming with v0.6; unsigned, so Windows SmartScreen asks you to click "More info", then "Run anyway")

## Privacy

Your progress stays on your device. No account, no server, no tracking.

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
- Figures: original drawings made for this project (MIT), checked against every question that uses them.
- Question data from [Ed0ardo/QuizPatenteB](https://github.com/Ed0ardo/QuizPatenteB) (MIT), see `content/LICENSE-QuizPatenteB` and `content/SOURCES.md`.
- Some help text (meanings, explanations) was written with AI help and checked by hand. The ministry text is the authority.

Via Libera is **not affiliated with** the Italian Ministry of Infrastructure and Transport (Ministero delle Infrastrutture e dei Trasporti).

Problems, wrong explanations or takedown requests: open a [GitHub issue](https://github.com/abhishekpcnair/via-libera/issues).

## Licence

Code: MIT, see `LICENSE`. Question data: see `content/LICENSE-QuizPatenteB`.
