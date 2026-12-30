# ORBIT build summary

2026-12-30 · Production bundle `index-WlruuUar.js`

| Verification | Result | Evidence |
| --- | --- | --- |
| Production build | Pass | TypeScript, Vite and static entry generation completed. |
| Unit tests | Pass | 30 of 30 passed across shaping, geometry, controls, history and storage. |
| JavaScript syntax | Pass | `node --check` passed for main.js, build scripts and compiled modules. |
| Static entries | Pass | The root and four routes in both the workspace and dist have the expected language, direction and existing JS and CSS targets. |
| Desktop render | Pass | One fast run found an interactive app, no console or page errors, no replacement glyphs and no horizontal overflow. |

## Acceptance results

The requested single fast render skipped full Playwright acceptance. Partial means the listed checks passed but the complete item has no browser verdict. Earlier failures were recorded against the previous bundle.

| Item | Result | Evidence and limits |
| --- | --- | --- |
| 1. Direct routes, reload, root redirect and Back | Partial | Static checks passed for all entries, including Arabic RTL. The desktop capture showed Practice Space. Reload and history navigation were not exercised. |
| 2. All 24 resource actions, focus and return | Not run | The previous build failed scroll restoration. Preset navigation, focus, selection and scroll restoration need browser verification. |
| 3. Arabic contexts, font changes and curved text | Partial | Shaping tests confirmed glyph positions and mark preservation. The desktop capture showed both bilingual proofs. All four contexts across font switches were not inspected. |
| 4. Gate layouts, B-12 and arrow | Not run | Layout switching and clipboard order were not exercised. |
| 5. Seal, A/B history, save, reopen and exports | Partial | Geometry tests covered radii 35, 55 and 75. History tests confirmed one undo restores B and retains the marker. The desktop capture showed upright WAVE. Browser downloads and the full save and reopen sequence remain unverified. |
| 6. Treatments, trays, keyboard and motion | Partial | Unit tests covered projection and controls. The 12 treatments, thumbnail, five trays, keyboard interactions and motion modes were not reviewed in the browser. |
| 7. Desktop and mobile layouts | Partial | The 1440 px desktop landing view passed. Other routes, 390 px views and the drawer were not tested. |
| 8. Source status and dates | Pass for stored ledger | All 42 entries in features/lessons/status.json record HTTP 200 on 2026-12-30. No live requests were repeated. |
