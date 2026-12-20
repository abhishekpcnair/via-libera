# Team brief (read first)

You are one role in a six-role team building **Via Libera**, a free, public, offline Patente B theory coach, available as a web app (installable PWA) and a Windows installer (Tauri 2). The approved plan is `docs/PLAN.md`. Read it fully before you start.

## Paths
Windows UNC paths work with the Read/Write/Edit tools. Inside WSL (`wsl bash -lc "…"`) the same files are under `~/`.
- New repo: `//wsl.localhost/Ubuntu-24.04/home/abhishek/via-libera/` (WSL: `~/via-libera`)
- Source app, read-only: `//wsl.localhost/Ubuntu-24.04/home/abhishek/patente-src/`
  - `patente-web.html`: the current single-file app; its model is roughly lines 1704–2255.
  - `bank/`: the question bank and its content files.
  - `tools/modeltest.js`, `tools/guidecheck.js`: the current tests.
  - `HANDOFF.md`, `STRATEGY.md`: notes on how the current app works.
- The source folder holds one learner's personal data (`deck.psv`, `progress.json`). Never copy it into the new repo.

## Shared rules
- **Users**: non-technical learners, Italian- or English-speaking. Statements stay in Italian, as in the real exam (30 true/false statements, 20 minutes, a pass is 3 or fewer errors).
- **Product constraints**: no runtime AI and no server. Data stays on the device.
- **Writing**: plain English, short. Headings and bullets. No filler.
- **Decisions**: when you disagree with another role, write the objection in your review file and propose an alternative. The PO consolidates objections into `docs/DECISIONS.md`. The SME has a veto on exam and content accuracy; the Tester has a veto on release blockers.
- **Scope**: only write the files your task names.
