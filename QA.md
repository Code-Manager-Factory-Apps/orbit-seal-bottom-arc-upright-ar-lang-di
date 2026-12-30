# ORBIT repair verification

Checked on 2026-12-30.

- `npm run build` passed TypeScript and bundled the application, HarfBuzz WASM, and catalog fonts. The build generated static entry points for the root and all four routes.
- `npm test` passed 22 tests across shaping, geometry, and project history and storage.
- `node --check` passed for `main.js`, `scripts/static-entry.mjs`, and the compiled application module.
- One `verify_and_screenshot.py --fast` run passed. The desktop page had 4,227 characters, interactive controls, no console or page errors, no replacement glyphs and no horizontal overflow. The screenshot showed the bilingual A and B seals.
- The fast run skipped mobile, motion capture and the five browser acceptance checks. Those interactions remain unverified in a browser.

## Historical pre-repair report

The following records the earlier failure and predates these fixes.

### Integrated production qualification

Checked: 2026-12-30. This receipt records the current lane state; it does not claim release qualification.

## Commands and preview

- Dependencies: `npm ci` — completed (150 packages installed).
- Source URL ledger: `node scripts/check-links.mjs` (also run by `npm run build`) — reported `links=42/42 checked=2026-12-30`.
- Build: `npm run build` — **failed** during `tsc --noEmit`; no production preview was produced.
- Browser: `npm run e2e -- --project=chromium-desktop` — **failed/blocked**. Playwright launched Vite at `http://127.0.0.1:4173`, but Vite failed to resolve `harfbuzzjs/dist/harfbuzz.wasm?url` from `shared/fonts.ts`. The browser never got an application render, so no browser assertions passed.
- Run diagnostics: the Playwright runner emitted failure screenshots, videos, and traces under `test-results/` while running; those generated files were cleared after review. The console evidence was the repeated Vite unresolved-import error above.
- Intended preview URL after a successful build: `http://127.0.0.1:4173` during E2E; `npm run preview -- --host 127.0.0.1` uses Vite's default preview port `4173`.
- Browser/viewports configured: Chromium desktop 1440×1000 and Chromium emulating iPhone 13. Only the desktop project was attempted; neither yielded a rendered app.

## Acceptance evidence

| Acceptance bullet | Result | Evidence / limit |
| --- | --- | --- |
| Four direct routes, refresh, separate scripts, root redirect, back/forward | **Blocked** | Added direct-route and history assertions in `tests/navigation.spec.ts`; Vite's unresolved WASM import stopped app startup. |
| Both actions for all 12 resources (24 actions), real destinations, presets, focus and return | **Blocked** | Test iterates all 12 `lessons` records and checks each source href/popup plus each preset route and selected lesson. No test reached the page. |
| Font switching and م context, joins, marks, coverage, punctuation before/after curving | **Not verified** | No browser render or shaping readout available. |
| Gate layouts, mixed line, B-12 order and physical arrow | **Blocked** | Resource-page checks are present but did not run past startup. Clipboard/copy-paste order was not independently exercised. |
| Seal radius, locked A, undo, local save, reopen, PNG/TXT/JSON export | **Blocked** | Studio test covers proof readiness, treatments, undo, pin/failure, radius control, save and file downloads. None executed in browser. |
| All 12 treatments, desktop/mobile views, focus, keyboard, pause/static motion | **Blocked** | Tests enumerate all 12 treatment buttons and include a mobile drawer Escape/focus check. The mobile project was not run; pause/scrub behavior and visual states remain unverified. |
| Source destinations and ledger | **Partial** | The checked-in `features/lessons/status.json` contains 42 unique URLs, all reporting status below 400 on 2026-12-30 (42/42). This is an HTTP ledger result, not proof that each destination's content or popup is usable. No dead or blocked URLs are recorded in the ledger. |

## Treatment and tray status

Implementation controls are present in source, but every entry below is **runtime unqualified** because the app did not render.

| Treatment | Status |
| --- | --- |
| Straight | Runtime unqualified |
| Diagonal | Runtime unqualified |
| Vertical | Runtime unqualified |
| Arc | Runtime unqualified |
| Circular seal | Runtime unqualified |
| Wave | Runtime unqualified |
| Freeform ribbon | Runtime unqualified |
| Perspective | Runtime unqualified |
| Cylinder | Runtime unqualified |
| Extrusion | Runtime unqualified |
| Overlap | Runtime unqualified |
| Motion | Runtime unqualified |

| Glyph tray | Status |
| --- | --- |
| Context | Runtime unqualified |
| Ligatures and marks | Runtime unqualified |
| Punctuation | Runtime unqualified |
| Numbers | Runtime unqualified |
| Symbols | Runtime unqualified |

## Blockers and limits

The `npm run build` typecheck reports these upstream issues outside Slice 8 ownership:

1. `shared/fonts.ts` cannot resolve `harfbuzzjs/dist/harfbuzz.wasm?url` in Vite, blocking the app's client bundle and every browser run.
2. TypeScript has no declaration for `harfbuzzjs`.
3. `shared/fonts.ts` casts font metadata axes inferred as `number[]` to the required tuple type `[number, number, number]`.

These need correction by the font pipeline owner, followed by a fresh build and full desktop/mobile E2E run. No production preview, shaping stack, screenshot review, zero-overflow check, broken-glyph check, or perceptual review was possible. Focus order, IndexedDB persistence, detailed route restoration, each external popup destination, effect geometry, exports' contents, and reduced-motion static equivalence therefore remain untested. The suite currently attempted 8 desktop tests and they were blocked by the shared startup failure; no pass count is claimed.

## Selected test level

Playwright E2E is the right level for these checks because the slice crosses the route, lesson data, preset navigation, studio controls, HarfBuzz loader, browser storage, and browser downloads. This candidate run did not satisfy the required base-fail/candidate-pass evidence: it failed at application startup before either condition could be compared.
