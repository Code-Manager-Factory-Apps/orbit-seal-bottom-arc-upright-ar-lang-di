# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: navigation.spec.ts >> try round-trip (en-kern): loads preset, focuses control, and restores scroll and selection
- Location: tests/navigation.spec.ts:250:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('#ctl-pairs')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('#ctl-pairs') with timeout 5000ms
  - waiting for locator('#ctl-pairs')

```

```yaml
- link "Skip to main content":
  - /url: "#page"
- banner:
  - link "ORBIT | مَدَار":
    - /url: /lab
    - text: ORBITمَدَار
  - navigation "Primary navigation":
    - link "01 English Resources":
      - /url: /en
    - link "02 مراجع الحروف العربية":
      - /url: /ar
    - link "03 English + العربية":
      - /url: /mix
    - link "04 Practice Space | مساحة التدريب":
      - /url: /lab
- main:
  - button "Back to resource"
  - group "Practice mode":
    - button "English" [pressed]
    - button "العربية"
    - button "Mixed"
  - button "Blank canvas"
  - button "Circular Wordmark"
  - group "Comparison view":
    - button "Single"
    - button "Split A / B" [pressed]
    - button "Overlay"
  - group "Zoom":
    - text: Zoom
    - slider "Zoom": "1"
    - text: 100%
    - button "Fit 100%"
  - button "Hide inspector" [expanded]
  - complementary "Controls":
    - tablist:
      - tab "Edit"
      - tab "Treatments" [selected]
      - tab "Brief"
      - tab "Save & Export"
    - text: Twelve type treatments
    - button "Reset"
    - listbox "Twelve type treatments":
      - button "01 Straight" [pressed]
      - button "02 Diagonal"
      - button "03 Vertical"
      - button "04 Arc"
      - button "05 Circular seal"
      - button "06 Wave"
      - button "07 Ribbon"
      - button "08 Perspective"
      - button "09 Cylinder"
      - button "10 Extrusion"
      - button "11 Overlap"
      - button "12 Motion"
    - text: Treatment parameters
    - paragraph: Reference baseline and alignment. Adjust metrics in Edit.
  - region "Comparison view":
    - group "Comparison actions":
      - button "Pin as A"
      - button "Swap A / B"
      - button "Mark first failure"
      - button "Undo" [disabled]
      - button "Redo" [disabled]
      - button "Reset"
    - group "Guides":
      - button "Baseline"
      - button "Bounds"
      - button "Joins"
      - button "Path"
      - button "Grid"
      - button "Circle"
    - figure "A — Pinned proof":
      - text: A — Pinned proof
      - region "Typography proof":
        - img "WAVE": WAVE 4 coverage / clipping warnings WAVE
        - list:
          - listitem: Missing glyph for "W" (U+0057) in Bodoni Moda.
          - listitem: Missing glyph for "A" (U+0041) in Bodoni Moda.
          - listitem: Missing glyph for "V" (U+0056) in Bodoni Moda.
          - listitem: Missing glyph for "E" (U+0045) in Bodoni Moda.
    - figure "B — Working proof":
      - text: B — Working proof
      - region "Typography proof":
        - img "WAVE": WAVE 4 coverage / clipping warnings WAVE
        - list:
          - listitem: Missing glyph for "W" (U+0057) in Bodoni Moda.
          - listitem: Missing glyph for "A" (U+0041) in Bodoni Moda.
          - listitem: Missing glyph for "V" (U+0056) in Bodoni Moda.
          - listitem: Missing glyph for "E" (U+0045) in Bodoni Moda.
    - text: Small-size preview (64 px)
    - region "Typography proof":
      - img "WAVE": WAVE 4 coverage / clipping warnings WAVE
      - list:
        - listitem: Missing glyph for "W" (U+0057) in Bodoni Moda.
        - listitem: Missing glyph for "A" (U+0041) in Bodoni Moda.
        - listitem: Missing glyph for "V" (U+0056) in Bodoni Moda.
        - listitem: Missing glyph for "E" (U+0045) in Bodoni Moda.
  - complementary "Glyphs & Fonts":
    - tablist:
      - tab "Glyphs" [selected]
      - tab "Fonts"
    - complementary "Glyph & Symbol Inspector":
      - heading "Glyphs, Signs & Symbols" [level=3]
      - paragraph: Search by character, name, or U+XXXX. Inspect real HarfBuzz glyph IDs, clusters and offsets.
      - text: Unicode search (char / name / U+0645)
      - searchbox "Unicode search (char / name / U+0645)"
      - list "Unicode results":
        - listitem:
          - text: م
          - strong: U+0645
          - text: ARABIC LETTER MEEM
          - button "Inspect"
          - button "Insert"
        - listitem:
          - text: ل
          - strong: U+0644
          - text: ARABIC LETTER LAM
          - button "Inspect"
          - button "Insert"
        - listitem:
          - text: ا
          - strong: U+0627
          - text: ARABIC LETTER ALEF
          - button "Inspect"
          - button "Insert"
        - listitem:
          - text: أ
          - strong: U+0623
          - text: ARABIC LETTER ALEF WITH HAMZA ABOVE
          - button "Inspect"
          - button "Insert"
        - listitem:
          - text: إ
          - strong: U+0625
          - text: ARABIC LETTER ALEF WITH HAMZA BELOW
          - button "Inspect"
          - button "Insert"
        - listitem:
          - text: ب
          - strong: U+0628
          - text: ARABIC LETTER BEH
          - button "Inspect"
          - button "Insert"
        - listitem:
          - text: ت
          - strong: U+062A
          - text: ARABIC LETTER TEH
          - button "Inspect"
          - button "Insert"
        - listitem:
          - text: ة
          - strong: U+0629
          - text: ARABIC LETTER TEH MARBUTA
          - button "Inspect"
          - button "Insert"
      - tablist "Five sample trays":
        - tab "Context" [selected]
        - tab "Ligatures & Marks"
        - tab "Punctuation"
        - tab "Numbers"
        - tab "Symbols"
      - region "Context":
        - paragraph: See how U+0645 changes glyph form with its neighbours while keeping the word intact.
        - button "م Isolated م (U+0645)"
        - button "+ Insert"
        - button "Proof"
        - 'button "مِلْح Initial: مِلْح"'
        - button "+ Insert"
        - button "Proof"
        - 'button "قَمَر Medial: قَمَر"'
        - button "+ Insert"
        - button "Proof"
        - 'button "نَجْم Final: نَجْم"'
        - button "+ Insert"
        - button "Proof"
      - region "Shaping readout":
        - heading "Unicode Sequence vs. Shaped Glyphs" [level=4]
        - text: IBM Plex Sans Arabic
        - img "مِلْح"
        - strong: "Logical Unicode:"
        - text: م U+0645 ِ U+0650 ل U+0644 ْ U+0652 ح U+062D
        - strong: "Shaped Glyphs (HarfBuzz):"
        - list:
          - listitem: "GID #588 cl 4 adv 40.238px"
          - listitem: "GID #1573 cl 2 adv 0px Δ(2.418, -28.148)"
          - listitem: "GID #381 cl 2 adv 19.902px"
          - listitem: "GID #1601 cl 0 adv 0px Δ(8.122, 36.394)"
          - listitem: "GID #920 cl 0 adv 30.752px"
      - region "OpenType Features & Alternates":
        - heading "Substitutions & Alternates" [level=4]
        - paragraph: "Required Arabic shaping locked: ccmp, locl, isol, init, medi, fina, rlig, mark, mkmk"
        - button "Standard Ligatures (liga) OFF"
        - button "Discretionary Ligatures (dlig) OFF"
        - button "Contextual Alternates (calt) OFF"
        - button "Tabular Figures (tnum) Unavailable" [disabled]
        - button "Proportional Figures (pnum) Unavailable" [disabled]
        - button "Oldstyle Figures (onum) Unavailable" [disabled]
        - button "Fractions (frac) OFF"
        - button "Small Caps (smcp) Unavailable" [disabled]
        - button "Slashed Zero (zero) OFF"
        - button "Stylistic Set 1 (ss01) OFF"
      - region "Compare across families":
        - heading "Compare Across Families" [level=4]
        - combobox "Select family to compare":
          - option "Amiri" [selected]
          - option "Noto Naskh Arabic"
          - option "Noto Kufi Arabic"
          - option "IBM Plex Sans Arabic"
        - text: IBM Plex Sans Arabic
        - img "مِلْح"
        - text: 5 glyphs · 90.892px Amiri
        - img "مِلْح"
        - text: 5 glyphs · 75.95px
      - region "Applied test":
        - heading "Applied Test" [level=4]
        - text: م
        - img "م"
        - text: "#906 مِلْح"
        - img "مِلْح"
        - text: "#588 #1573 #381 #1601 #920 قَمَر"
        - img "قَمَر"
        - text: "#455 #1600 #916 #1600 #813 نَجْم"
        - img "نَجْم"
        - text: "#912 #1573 #607 #1600 #407"
      - heading "Inspector & Unicode References" [level=4]
      - heading "Verified references" [level=4]
      - list:
        - listitem:
          - link "Glyph":
            - /url: https://opentype.js.org/glyph-inspector.html
          - text: Available (200) · 2026-12-30
        - listitem:
          - link "Features":
            - /url: https://learn.microsoft.com/en-us/typography/opentype/spec/featurelist
          - text: Available (200) · 2026-12-30
        - listitem:
          - link "Unicode Arabic":
            - /url: https://www.unicode.org/Public/18.0.0/charts/nameslist/0600/
          - text: Available (200) · 2026-12-30
        - listitem:
          - link "Unicode Punctuation":
            - /url: https://www.unicode.org/Public/18.0.0/charts/nameslist/2000/
          - text: Available (200) · 2026-12-30
```

# Test source

```ts
  194 | 
  195 |     await controlsBtn.tap();
  196 |     await expect(targetPage.locator('.rail.is-open')).toBeVisible();
  197 |     await targetPage.locator('.rail .drawer-close').tap();
  198 |     await expect(targetPage.locator('.rail.is-open')).toHaveCount(0);
  199 |     await expect(controlsBtn).toBeFocused();
  200 | 
  201 |     await testInfo.attach('mobile-drawer-check.json', {
  202 |       body: JSON.stringify({
  203 |         project: testInfo.project.name,
  204 |         testedWidth: 390,
  205 |         railOpenedAndEscaped: true,
  206 |         inspectorOpenedAndEscaped: true,
  207 |         closeButtonRestoredFocus: true,
  208 |         inspectorTouchCloseRestoredFocus: true,
  209 |       }, null, 2),
  210 |       contentType: 'application/json',
  211 |     });
  212 |   } finally {
  213 |     await mobileCtx?.close();
  214 |   }
  215 | });
  216 | 
  217 | for (const lesson of lessons) {
  218 |   test(`source link (${lesson.id}): verifies destination and popup`, async ({ page, context }, testInfo) => {
  219 |     await page.goto(`/${lesson.mode}`);
  220 |     const card = page.locator(`.lesson-entry[data-lesson="${lesson.id}"]`);
  221 |     const source = card.locator('.lesson-actions a');
  222 | 
  223 |     await expect(source).toHaveAttribute('href', lesson.url);
  224 |     await expect(source).toHaveAttribute('target', '_blank');
  225 | 
  226 |     const popupPromise = context.waitForEvent('page');
  227 |     await source.click();
  228 |     const popup = await popupPromise;
  229 |     await popup.waitForLoadState('domcontentloaded', { timeout: 10_000 }).catch(() => {});
  230 | 
  231 |     const actualPopupUrl = popup.url();
  232 |     const allowed = allowedPopupUrls(lesson.url).map(normalizeUrlForCompare);
  233 |     const normalizedActual = normalizeUrlForCompare(actualPopupUrl);
  234 | 
  235 |     await testInfo.attach(`source-popup-${lesson.id}.json`, {
  236 |       body: JSON.stringify({
  237 |         lessonId: lesson.id,
  238 |         expectedUrl: lesson.url,
  239 |         actualPopupUrl,
  240 |         allowedNormalized: allowed,
  241 |         ledger: LEDGER[lesson.url] ?? null,
  242 |       }, null, 2),
  243 |       contentType: 'application/json',
  244 |     });
  245 | 
  246 |     await popup.close();
  247 |     expect(allowed.some((u) => normalizedActual === u || normalizedActual.startsWith(u))).toBe(true);
  248 |   });
  249 | 
  250 |   test(`try round-trip (${lesson.id}): loads preset, focuses control, and restores scroll and selection`, async ({ page }, testInfo) => {
  251 |     await page.goto(`/${lesson.mode}`);
  252 |     await waitForFontsAndProofs(page);
  253 | 
  254 |     const card = page.locator(`.lesson-entry[data-lesson="${lesson.id}"]`);
  255 |     const tryBtn = card.locator('.lesson-actions button');
  256 |     await tryBtn.scrollIntoViewIfNeeded();
  257 |     const beforeY = await waitForSettledScroll(page);
  258 | 
  259 |     await tryBtn.click();
  260 |     await expect(page).toHaveURL(/\/lab$/);
  261 |     await expect(page.locator('.studio')).toBeVisible();
  262 |     await expect(page.locator('.app-shell')).toHaveAttribute('data-selected-lesson', lesson.id);
  263 |     await waitForFontsAndProofs(page);
  264 | 
  265 |     const expectedMode = lesson.preset.doc.mode;
  266 |     const expectedScript: 'en' | 'ar' =
  267 |       expectedMode === 'ar' || lesson.preset.focus === 'text-ar' || lesson.preset.focus === 'ar' ? 'ar' : 'en';
  268 |     const expectedFx = lesson.preset.doc.fx;
  269 |     const expectedText = lesson.preset.doc[expectedScript].text;
  270 |     const expectedFont = lesson.preset.doc[expectedScript].font;
  271 | 
  272 |     // Verify mode, document locale, script, treatment, font, text, and active control BEFORE changing tabs.
  273 |     await expect(page.locator('.studio')).toHaveAttribute('data-mode', expectedMode);
  274 |     await expect(page.locator('html')).toHaveAttribute('lang', expectedMode === 'ar' ? 'ar' : 'en');
  275 |     await expect(page.locator('html')).toHaveAttribute('dir', expectedMode === 'ar' ? 'rtl' : 'ltr');
  276 |     await expect(page.locator('main#page')).toHaveAttribute('lang', expectedMode === 'ar' ? 'ar' : 'en');
  277 |     await expect(page.locator('main#page')).toHaveAttribute('dir', expectedMode === 'ar' ? 'rtl' : 'ltr');
  278 | 
  279 |     if (expectedMode === 'mix') {
  280 |       const activeScriptBtn = page.locator('.studio-toolbar .studio-seg').nth(1).locator('button[aria-pressed="true"]');
  281 |       await expect(activeScriptBtn).toContainText(expectedScript === 'ar' ? 'العربية' : 'English');
  282 |     }
  283 | 
  284 |     await expect(page.locator('.proof-stage .proof').first()).toHaveAttribute('data-fx', expectedFx);
  285 |     await expect(page.locator(`.proof-stage .proof .proof-run.proof-${expectedScript}`).first()).toHaveAttribute('aria-label', expectedText);
  286 | 
  287 |     const focusKey = lesson.preset.focus;
  288 |     const isEffectControl = EFFECTS_KEYS.has(focusKey);
  289 |     const ctlId = focusKey === 'text' && expectedMode === 'mix'
  290 |       ? (expectedScript === 'ar' ? 'ctl-text-ar' : 'ctl-text-en')
  291 |       : `ctl-${focusKey}`;
  292 | 
  293 |     const ctlLocator = page.locator(`#${ctlId}`);
> 294 |     await expect(ctlLocator).toBeVisible();
      |                              ^ Error: expect(locator).toBeVisible() failed
  295 | 
  296 |     const activeMatchesControl = await page.evaluate((id) => {
  297 |       const active = document.activeElement;
  298 |       const container = document.getElementById(id);
  299 |       return Boolean(active && container && (active === container || container.contains(active)));
  300 |     }, ctlId);
  301 |     expect(activeMatchesControl).toBe(true);
  302 |     const studioActive = await page.evaluate(() => {
  303 |       const el = document.activeElement as HTMLElement | null;
  304 |       return {
  305 |         id: el?.id || null,
  306 |         tagName: el?.tagName ?? null,
  307 |         type: el instanceof HTMLInputElement ? el.type : null,
  308 |         value: el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
  309 |           ? el.value
  310 |           : null,
  311 |         text: el?.textContent?.trim() ?? null,
  312 |       };
  313 |     });
  314 | 
  315 |     const textCtlId = expectedMode === 'mix' ? (expectedScript === 'ar' ? 'ctl-text-ar' : 'ctl-text-en') : 'ctl-text';
  316 |     if (!isEffectControl) {
  317 |       await expect(page.locator('#ctl-font-select')).toHaveValue(expectedFont);
  318 |       await expect(page.locator(`#${textCtlId}`)).toHaveValue(expectedText);
  319 |     } else {
  320 |       // Switch to Edit tab only AFTER asserting mode, script, treatment, text, and active control.
  321 |       await page.locator('.rail .panel-tab').first().click();
  322 |       await expect(page.locator('#ctl-font-select')).toHaveValue(expectedFont);
  323 |       await expect(page.locator(`#${textCtlId}`)).toHaveValue(expectedText);
  324 |     }
  325 | 
  326 |     // Browser Back: verify settled scroll, selected lesson, and focus restoration.
  327 |     await page.goBack();
  328 |     await expect(page).toHaveURL(new RegExp(`/${lesson.mode}$`));
  329 |     await expect(page.locator('.app-shell')).toHaveAttribute('data-selected-lesson', lesson.id);
  330 |     await expect.poll(async () => waitForSettledScroll(page), {
  331 |       message: `Expected scrollY to settle near beforeY=${beforeY} for ${lesson.id}`,
  332 |       timeout: 3000,
  333 |     }).toBeGreaterThanOrEqual(Math.max(0, beforeY - 2));
  334 |     const afterY = await waitForSettledScroll(page);
  335 | 
  336 |     const backActive = await page.evaluate((id) => {
  337 |       const el = document.activeElement as HTMLElement | null;
  338 |       return {
  339 |         id: el?.id || null,
  340 |         tagName: el?.tagName ?? null,
  341 |         type: el instanceof HTMLInputElement ? el.type : null,
  342 |         value: el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
  343 |           ? el.value
  344 |           : null,
  345 |         text: el?.textContent?.trim() ?? null,
  346 |         lessonId: el?.closest('[data-lesson]')?.getAttribute('data-lesson') ?? null,
  347 |         matchesCard: Boolean(el?.closest(`[data-lesson="${id}"]`)),
  348 |       };
  349 |     }, lesson.id);
  350 | 
  351 |     expect(Math.abs(afterY - beforeY)).toBeLessThanOrEqual(2);
  352 |     expect(backActive.matchesCard).toBe(true);
  353 | 
  354 |     // In-app return button ("Back to resource" / "العودة إلى المرجع"): verify round-trip as well.
  355 |     await tryBtn.click();
  356 |     await expect(page).toHaveURL(/\/lab$/);
  357 |     await waitForFontsAndProofs(page);
  358 |     if ((await page.locator('.rail.is-open').count()) > 0) {
  359 |       await page.keyboard.press('Escape');
  360 |       await expect(page.locator('.rail.is-open')).toHaveCount(0);
  361 |     }
  362 |     const backBtn = page.locator('.studio-btn-back');
  363 |     await expect(backBtn).toBeVisible();
  364 |     await backBtn.click();
  365 |     await expect(page).toHaveURL(new RegExp(`/${lesson.mode}$`));
  366 |     await expect(page.locator('.app-shell')).toHaveAttribute('data-selected-lesson', lesson.id);
  367 |     await expect.poll(async () => waitForSettledScroll(page), {
  368 |       message: `Expected in-app Back scrollY to settle near beforeY=${beforeY} for ${lesson.id}`,
  369 |       timeout: 3000,
  370 |     }).toBeGreaterThanOrEqual(Math.max(0, beforeY - 2));
  371 |     const inAppAfterY = await waitForSettledScroll(page);
  372 |     expect(Math.abs(inAppAfterY - beforeY)).toBeLessThanOrEqual(2);
  373 |     const inAppActive = await page.evaluate(() => {
  374 |       const el = document.activeElement as HTMLElement | null;
  375 |       return {
  376 |         id: el?.id || null,
  377 |         tagName: el?.tagName ?? null,
  378 |         text: el?.textContent?.trim() ?? null,
  379 |         lessonId: el?.closest('[data-lesson]')?.getAttribute('data-lesson') ?? null,
  380 |       };
  381 |     });
  382 | 
  383 |     await testInfo.attach(`round-trip-${lesson.id}.json`, {
  384 |       body: JSON.stringify({
  385 |         lessonId: lesson.id,
  386 |         mode: lesson.mode,
  387 |         focusControl: ctlId,
  388 |         studioActive,
  389 |         beforeY,
  390 |         afterY,
  391 |         inAppAfterY,
  392 |         backActive,
  393 |         inAppActive,
  394 |         actions: ['try-in-practice-space', 'browser-back', 'in-app-back'],
```