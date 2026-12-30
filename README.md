# ORBIT | مَدَار

ORBIT is a React + TypeScript + Vite bilingual typography studio. It uses client-side routes `/en`, `/ar`, `/mix`, and `/lab`; the root route redirects to `/lab`. Text shaping is implemented through `harfbuzzjs` and the proof renderer consumes shaped outlines. The production bundle includes HarfBuzz WASM and local copies of the eight catalog families with their licenses.

## Run locally

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:5173/lab` (or `/en`, `/ar`, `/mix`). To build and serve the production bundle:

```sh
npm run build
npm run preview -- --host 127.0.0.1
```

The build checks TypeScript, bundles from `source.html`, and refreshes the static HTML entry points in the project root and route folders. Serve this directory directly or preview `dist/` through Vite. Run `npm run check` separately to refresh the live link ledger. Run browser qualification with `npm run e2e`; Playwright starts Vite on `http://127.0.0.1:4173` and includes Chromium desktop and mobile projects. The current qualification outcome and known blockers are recorded in [QA.md](./QA.md).

The Playwright report and failure screenshots are generated locally under `playwright-report/` and `test-results/` when tests run. No deployment was performed.
