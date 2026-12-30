# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: studio.spec.ts >> featured A55/B75 seal proofs (64px, 240px), 05 thumbnail, and upright lower arc
- Location: tests/studio.spec.ts:116:1

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 45.17
Received:   45.17
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - link "Skip to main content" [ref=e4] [cursor=pointer]:
    - /url: "#page"
  - banner [ref=e5]:
    - link "ORBIT | مَدَار" [ref=e7] [cursor=pointer]:
      - /url: ""
    - navigation "Primary navigation" [ref=e13]:
      - link "01 English Resources" [ref=e14] [cursor=pointer]:
        - /url: /en
        - generic [ref=e15]: "01"
        - generic [ref=e16]: English Resources
      - link "02 مراجع الحروف العربية" [ref=e17] [cursor=pointer]:
        - /url: /ar
        - generic [ref=e18]: "02"
        - generic [ref=e19]: مراجع الحروف العربية
      - link "03 English + العربية" [ref=e20] [cursor=pointer]:
        - /url: /mix
        - generic [ref=e21]: "03"
        - generic [ref=e22]: English + العربية
      - link "04 Practice Space | مساحة التدريب" [ref=e23] [cursor=pointer]:
        - /url: ""
        - generic [ref=e24]: "04"
        - generic [ref=e25]: Practice Space | مساحة التدريب
  - main [ref=e26]:
    - generic [ref=e27]:
      - generic [ref=e28]:
        - generic [ref=e29]:
          - group "Practice mode" [ref=e30]:
            - button "English" [ref=e31] [cursor=pointer]
            - button "العربية" [ref=e32] [cursor=pointer]
            - button "Mixed" [pressed] [ref=e33] [cursor=pointer]
          - group "Active script" [ref=e34]:
            - button "English" [pressed] [ref=e35] [cursor=pointer]
            - button "العربية" [ref=e36] [cursor=pointer]
          - button "Blank canvas" [ref=e37] [cursor=pointer]
          - button "Circular Wordmark" [ref=e38] [cursor=pointer]
        - generic [ref=e39]:
          - group "Comparison view" [ref=e40]:
            - button "Single" [ref=e41] [cursor=pointer]
            - button "Split A / B" [pressed] [ref=e42] [cursor=pointer]
            - button "Overlay" [ref=e43] [cursor=pointer]
          - group "Zoom" [ref=e44]:
            - slider "Zoom" [ref=e46]: "1"
            - generic [ref=e47]: 100%
            - button "Fit 100%" [ref=e48] [cursor=pointer]
      - region "Comparison view" [ref=e50]:
        - generic [ref=e51]:
          - group "Comparison actions" [ref=e52]:
            - button "Pin as A" [ref=e53] [cursor=pointer]
            - button "Swap A / B" [ref=e54] [cursor=pointer]
            - button "Mark first failure" [ref=e55] [cursor=pointer]
            - button "Undo" [disabled] [ref=e56]
            - button "Redo" [disabled] [ref=e57]
            - button "Reset" [ref=e58] [cursor=pointer]
          - group "Guides" [ref=e59]:
            - button "Baseline" [ref=e60] [cursor=pointer]
            - button "Bounds" [ref=e61] [cursor=pointer]
            - button "Joins" [ref=e62] [cursor=pointer]
            - button "Path" [ref=e63] [cursor=pointer]
            - button "Grid" [ref=e64] [cursor=pointer]
            - button "Circle" [ref=e65] [cursor=pointer]
        - generic [ref=e66]:
          - figure "A — Pinned proof" [ref=e67]:
            - region "Typography proof" [ref=e70]:
              - img "WAVE مَوْجَة" [ref=e71]:
                - generic [ref=e73]:
                  - generic "WAVE" [ref=e74]
                  - generic "مَوْجَة" [ref=e76]
                - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e89]: 4 coverage / clipping warnings
                - generic [ref=e91]: WAVE · مَوْجَة
              - list [ref=e92]:
                - listitem [ref=e93]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                - listitem [ref=e94]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                - listitem [ref=e95]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                - listitem [ref=e96]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
          - figure "B — Working proof" [ref=e97]:
            - region "Typography proof" [ref=e100]:
              - img "WAVE مَوْجَة" [ref=e101]:
                - generic [ref=e103]:
                  - generic "WAVE" [ref=e104]
                  - generic "مَوْجَة" [ref=e106]
                - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e119]: 4 coverage / clipping warnings
                - generic [ref=e121]: WAVE · مَوْجَة
              - list [ref=e122]:
                - listitem [ref=e123]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                - listitem [ref=e124]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                - listitem [ref=e125]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                - listitem [ref=e126]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
        - region "Featured exercise — The Circular Wordmark" [ref=e127]:
          - generic [ref=e128]:
            - generic [ref=e129]:
              - heading "Featured exercise — The Circular Wordmark" [level=3] [ref=e130]
              - paragraph [ref=e131]: Which version preserves the vowel marks, the opening of the A and comfortable space at the rim?
            - generic [ref=e132] [cursor=pointer]:
              - checkbox "Hide A / B labels (blind test)" [ref=e133]
              - generic [ref=e134]: Hide A / B labels (blind test)
          - generic [ref=e135]:
            - generic [ref=e136]:
              - generic [ref=e137]:
                - generic [ref=e138]: A — Pinned proof · 64 px
                - region "Typography proof" [ref=e140]:
                  - img "WAVE مَوْجَة" [ref=e141]:
                    - generic [ref=e143]:
                      - generic "WAVE" [ref=e144]
                      - generic "مَوْجَة" [ref=e146]
                    - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e159]: 4 coverage / clipping warnings
                    - generic [ref=e161]: WAVE · مَوْجَة
                  - list [ref=e162]:
                    - listitem [ref=e163]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                    - listitem [ref=e164]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                    - listitem [ref=e165]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                    - listitem [ref=e166]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
              - generic [ref=e167]:
                - generic [ref=e168]: B — Working proof · 64 px
                - region "Typography proof" [ref=e170]:
                  - img "WAVE مَوْجَة" [ref=e171]:
                    - generic [ref=e173]:
                      - generic "WAVE" [ref=e174]
                      - generic "مَوْجَة" [ref=e176]
                    - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e189]: 4 coverage / clipping warnings
                    - generic [ref=e191]: WAVE · مَوْجَة
                  - list [ref=e192]:
                    - listitem [ref=e193]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                    - listitem [ref=e194]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                    - listitem [ref=e195]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                    - listitem [ref=e196]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
            - generic [ref=e197]:
              - generic [ref=e198]:
                - generic [ref=e199]: A — Pinned proof · 240 px
                - region "Typography proof" [ref=e201]:
                  - img "WAVE مَوْجَة" [ref=e202]:
                    - generic [ref=e204]:
                      - generic "WAVE" [ref=e205]
                      - generic "مَوْجَة" [ref=e207]
                    - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e220]: 4 coverage / clipping warnings
                    - generic [ref=e222]: WAVE · مَوْجَة
                  - list [ref=e223]:
                    - listitem [ref=e224]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                    - listitem [ref=e225]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                    - listitem [ref=e226]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                    - listitem [ref=e227]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
              - generic [ref=e228]:
                - generic [ref=e229]: B — Working proof · 240 px
                - region "Typography proof" [ref=e231]:
                  - img "WAVE مَوْجَة" [ref=e232]:
                    - generic [ref=e234]:
                      - generic "WAVE" [ref=e235]
                      - generic "مَوْجَة" [ref=e237]
                    - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e250]: 4 coverage / clipping warnings
                    - generic [ref=e252]: WAVE · مَوْجَة
                  - list [ref=e253]:
                    - listitem [ref=e254]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                    - listitem [ref=e255]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                    - listitem [ref=e256]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                    - listitem [ref=e257]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
          - paragraph [ref=e258]: "Example critique (for reference, not reader data): At radius 55, the kasra and fatha crowd the outer rim; at radius 75, the counter of A stays open."
      - generic [ref=e259]:
        - button "Controls" [ref=e260] [cursor=pointer]
        - button "Glyphs & Fonts" [ref=e261] [cursor=pointer]
```

# Test source

```ts
  63  | }> {
  64  |   return proofContainer.evaluate((el) => {
  65  |     const readPaths = (root: Element | null) =>
  66  |       root
  67  |         ? Array.from(root.querySelectorAll('.proof-outline path[d], path[d]')).map(
  68  |             (p) => p.getAttribute('d') ?? '',
  69  |           )
  70  |         : [];
  71  |     const topEl = el.querySelector('.proof-run[data-arc="top"]');
  72  |     const bottomEl = el.querySelector('.proof-run[data-arc="bottom"]');
  73  |     return {
  74  |       all: Array.from(el.querySelectorAll('.proof-outline path[d]')).map(
  75  |         (p) => p.getAttribute('d') ?? '',
  76  |       ),
  77  |       top: readPaths(topEl),
  78  |       bottom: readPaths(bottomEl),
  79  |       ghostCount: el.querySelectorAll('.proof-ghost path[d]').length,
  80  |       hasClipPath: el.querySelectorAll('clipPath').length > 0,
  81  |     };
  82  |   });
  83  | }
  84  | 
  85  | async function measureSealGeometry(proofContainer: Locator): Promise<{
  86  |   topBox: { x: number; y: number; width: number; height: number } | null;
  87  |   bottomBox: { x: number; y: number; width: number; height: number } | null;
  88  |   bottomPathBoxes: Array<{ x: number; y: number; width: number; height: number }>;
  89  | }> {
  90  |   return proofContainer.evaluate((el) => {
  91  |     const boxOf = (node: Element | null) => {
  92  |       if (!(node instanceof SVGGraphicsElement)) return null;
  93  |       const b = node.getBBox();
  94  |       return {
  95  |         x: Math.round(b.x * 100) / 100,
  96  |         y: Math.round(b.y * 100) / 100,
  97  |         width: Math.round(b.width * 100) / 100,
  98  |         height: Math.round(b.height * 100) / 100,
  99  |       };
  100 |     };
  101 |     const top = el.querySelector('.proof-run[data-arc="top"]');
  102 |     const bottom = el.querySelector('.proof-run[data-arc="bottom"]');
  103 |     const bottomPaths = bottom
  104 |       ? Array.from(bottom.querySelectorAll('.proof-outline path[d]'))
  105 |           .map((p) => boxOf(p))
  106 |           .filter((b): b is { x: number; y: number; width: number; height: number } => b !== null)
  107 |       : [];
  108 |     return {
  109 |       topBox: boxOf(top),
  110 |       bottomBox: boxOf(bottom),
  111 |       bottomPathBoxes: bottomPaths,
  112 |     };
  113 |   });
  114 | }
  115 | 
  116 | test('featured A55/B75 seal proofs (64px, 240px), 05 thumbnail, and upright lower arc', async ({
  117 |   page,
  118 | }, testInfo) => {
  119 |   await page.goto('/lab');
  120 |   const proofA = page.locator('#proof-a');
  121 |   const proofB = page.locator('#proof-b');
  122 |   await waitForProofReady(proofA);
  123 |   await waitForProofReady(proofB);
  124 | 
  125 |   const sealExercise = page.locator('.seal-exercise');
  126 |   await expect(sealExercise).toBeVisible();
  127 |   const stamps64 = sealExercise.locator('.seal-stamp[data-size="64"]');
  128 |   const stamps240 = sealExercise.locator('.seal-stamp[data-size="240"]');
  129 |   await expect(stamps64).toHaveCount(2);
  130 |   await expect(stamps240).toHaveCount(2);
  131 | 
  132 |   for (const stamp of [stamps64.nth(0), stamps64.nth(1), stamps240.nth(0), stamps240.nth(1)]) {
  133 |     await waitForProofReady(stamp);
  134 |   }
  135 | 
  136 |   await testInfo.attach('seal-a55-64px.png', {
  137 |     body: await stamps64.nth(0).locator('.seal-box').screenshot(),
  138 |     contentType: 'image/png',
  139 |   });
  140 |   await testInfo.attach('seal-b75-64px.png', {
  141 |     body: await stamps64.nth(1).locator('.seal-box').screenshot(),
  142 |     contentType: 'image/png',
  143 |   });
  144 |   await testInfo.attach('seal-a55-240px.png', {
  145 |     body: await stamps240.nth(0).locator('.seal-box').screenshot(),
  146 |     contentType: 'image/png',
  147 |   });
  148 |   await testInfo.attach('seal-b75-240px.png', {
  149 |     body: await stamps240.nth(1).locator('.seal-box').screenshot(),
  150 |     contentType: 'image/png',
  151 |   });
  152 | 
  153 |   // Verify lower arc is positioned below center (y > 180) and distinct from upper arc
  154 |   const geomA = await measureSealGeometry(proofA);
  155 |   const geomB = await measureSealGeometry(proofB);
  156 |   expect(geomA.topBox).not.toBeNull();
  157 |   expect(geomA.bottomBox).not.toBeNull();
  158 |   expect(geomB.topBox).not.toBeNull();
  159 |   expect(geomB.bottomBox).not.toBeNull();
  160 |   expect(geomA.bottomBox!.y).toBeGreaterThan(geomA.topBox!.y);
  161 |   expect(geomB.bottomBox!.y).toBeGreaterThan(geomB.topBox!.y);
  162 |   // B (r=75) should span wider/taller than A (r=55)
> 163 |   expect(geomB.bottomBox!.width).toBeGreaterThan(geomA.bottomBox!.width);
      |                                  ^ Error: expect(received).toBeGreaterThan(expected)
  164 |   // Bottom English glyphs (WAVE) advance left-to-right across the lower arc
  165 |   expect(geomB.bottomPathBoxes.length).toBeGreaterThanOrEqual(4);
  166 |   expect(geomB.bottomPathBoxes[geomB.bottomPathBoxes.length - 1].x).toBeGreaterThan(
  167 |     geomB.bottomPathBoxes[0].x,
  168 |   );
  169 | 
  170 |   // Capture 05 Circular seal thumbnail in Treatments panel
  171 |   await openRailTab(page, /Treatments/);
  172 |   const sealCard = page.locator('[data-fx="seal"]');
  173 |   await expect(sealCard).toHaveAttribute('aria-pressed', 'true');
  174 |   await waitForProofReady(sealCard);
  175 |   await testInfo.attach('treatment-05-seal-thumbnail.png', {
  176 |     body: await sealCard.screenshot(),
  177 |     contentType: 'image/png',
  178 |   });
  179 | 
  180 |   await testInfo.attach('seal-measurements.json', {
  181 |     body: JSON.stringify({ geomA, geomB }, null, 2),
  182 |     contentType: 'application/json',
  183 |   });
  184 | });
  185 | 
  186 | test('seal link/unlink and independent radius, start angle, and direction controls', async ({
  187 |   page,
  188 | }) => {
  189 |   await page.goto('/lab');
  190 |   const proofB = page.locator('#proof-b');
  191 |   await waitForProofReady(proofB);
  192 | 
  193 |   await openRailTab(page, /Treatments/);
  194 |   const linkCheckbox = page.locator('#ctl-linkRadii input[type="checkbox"]');
  195 |   await expect(linkCheckbox).toBeChecked();
  196 | 
  197 |   const initial = await readArcOutlines(proofB);
  198 |   expect(initial.top.length).toBeGreaterThan(0);
  199 |   expect(initial.bottom.length).toBeGreaterThan(0);
  200 | 
  201 |   // Unlink top & bottom radii
  202 |   await linkCheckbox.uncheck();
  203 |   await expect(linkCheckbox).not.toBeChecked();
  204 | 
  205 |   // Change bottom radius only -> bottom changes, top stays identical
  206 |   await setNumberControl(page.locator('#ctl-bottomRadius'), 120);
  207 |   await waitForProofReady(proofB);
  208 |   const afterBottomRadius = await readArcOutlines(proofB);
  209 |   expect(afterBottomRadius.top).toEqual(initial.top);
  210 |   expect(afterBottomRadius.bottom).not.toEqual(initial.bottom);
  211 | 
  212 |   // Change top radius only -> top changes, bottom stays identical to its 120 state
  213 |   await setNumberControl(page.locator('#ctl-topRadius'), 95);
  214 |   await waitForProofReady(proofB);
  215 |   const afterTopRadius = await readArcOutlines(proofB);
  216 |   expect(afterTopRadius.top).not.toEqual(afterBottomRadius.top);
  217 |   expect(afterTopRadius.bottom).toEqual(afterBottomRadius.bottom);
  218 | 
  219 |   // Change independent start angles
  220 |   await setNumberControl(page.locator('#ctl-bottomStart'), 115);
  221 |   await waitForProofReady(proofB);
  222 |   const afterBottomStart = await readArcOutlines(proofB);
  223 |   expect(afterBottomStart.bottom).not.toEqual(afterTopRadius.bottom);
  224 |   expect(afterBottomStart.top).toEqual(afterTopRadius.top);
  225 | 
  226 |   await setNumberControl(page.locator('#ctl-topStart'), -60);
  227 |   await waitForProofReady(proofB);
  228 |   const afterTopStart = await readArcOutlines(proofB);
  229 |   expect(afterTopStart.top).not.toEqual(afterBottomStart.top);
  230 |   expect(afterTopStart.bottom).toEqual(afterBottomStart.bottom);
  231 | 
  232 |   // Change independent directions
  233 |   await page.locator('#ctl-topDirection button', { hasText: 'Counterclockwise' }).click();
  234 |   await waitForProofReady(proofB);
  235 |   const afterTopDir = await readArcOutlines(proofB);
  236 |   expect(afterTopDir.top).not.toEqual(afterTopStart.top);
  237 | 
  238 |   await page.locator('#ctl-bottomDirection button', { hasText: 'Clockwise' }).click();
  239 |   await waitForProofReady(proofB);
  240 |   const afterBottomDir = await readArcOutlines(proofB);
  241 |   expect(afterBottomDir.bottom).not.toEqual(afterTopDir.bottom);
  242 | 
  243 |   // Re-link radii and verify topRadius & bottomRadius sync to #ctl-radius
  244 |   await linkCheckbox.check();
  245 |   await expect(linkCheckbox).toBeChecked();
  246 |   await setNumberControl(page.locator('#ctl-radius'), 88);
  247 |   await expect(page.locator('#ctl-topRadius input[type="number"]')).toHaveValue('88');
  248 |   await expect(page.locator('#ctl-bottomRadius input[type="number"]')).toHaveValue('88');
  249 | });
  250 | 
  251 | test('lower Arabic typing on seal in mix and ar modes keeps connected RTL outlines', async ({
  252 |   page,
  253 | }, testInfo) => {
  254 |   await page.goto('/lab');
  255 |   const proofB = page.locator('#proof-b');
  256 |   await waitForProofReady(proofB);
  257 | 
  258 |   // Mix mode: place Arabic on bottom arc
  259 |   await openRailTab(page, /Treatments/);
  260 |   await page.locator('#ctl-arBottom button', { hasText: /Arabic bottom/ }).click();
  261 |   await waitForProofReady(proofB);
  262 |   await expect(proofB.locator('.proof-run.proof-ar')).toHaveAttribute('data-arc', 'bottom');
  263 |   await expect(proofB.locator('.proof-run.proof-en')).toHaveAttribute('data-arc', 'top');
```