# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: studio.spec.ts >> seal link/unlink and independent radius, start angle, and direction controls
- Location: tests/studio.spec.ts:186:1

# Error details

```
Error: expect(received).not.toEqual(expected) // deep equality

Expected: not ["", "", "", ""]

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
      - generic [ref=e49]:
        - dialog "Controls" [ref=e51]:
          - generic [ref=e52]:
            - tablist [ref=e53]:
              - tab "Edit" [ref=e54] [cursor=pointer]
              - tab "Treatments" [selected] [ref=e55] [cursor=pointer]
              - tab "Brief" [ref=e56] [cursor=pointer]
              - tab "Save & Export" [ref=e57] [cursor=pointer]
            - button "Close" [ref=e58] [cursor=pointer]
          - generic [ref=e60]:
            - generic [ref=e61]:
              - generic [ref=e62]:
                - generic [ref=e63]: Twelve type treatments
                - button "Reset" [ref=e64] [cursor=pointer]
              - listbox "Twelve type treatments" [ref=e65]:
                - button "01 Straight" [ref=e66] [cursor=pointer]:
                  - region [ref=e68]:
                    - img [ref=e69]:
                      - generic [ref=e71]:
                        - generic [ref=e72]: WAVE
                        - generic [ref=e74]: مَوْجَة
                      - generic [ref=e85]: 4 coverage / clipping warnings
                      - generic [ref=e87]: WAVE · مَوْجَة
                  - generic [ref=e88]:
                    - generic [ref=e89]: "01"
                    - generic [ref=e90]: Straight
                - button "02 Diagonal" [ref=e91] [cursor=pointer]:
                  - region [ref=e93]:
                    - img [ref=e94]:
                      - generic [ref=e96]:
                        - generic [ref=e97]: WAVE
                        - generic [ref=e99]: مَوْجَة
                      - generic [ref=e110]: 4 coverage / clipping warnings
                      - generic [ref=e112]: WAVE · مَوْجَة
                  - generic [ref=e113]:
                    - generic [ref=e114]: "02"
                    - generic [ref=e115]: Diagonal
                - button "03 Vertical" [ref=e116] [cursor=pointer]:
                  - region [ref=e118]:
                    - img [ref=e119]:
                      - generic [ref=e121]:
                        - generic [ref=e122]: WAVE
                        - generic [ref=e124]: مَوْجَة
                      - generic [ref=e135]: 4 coverage / clipping warnings
                      - generic [ref=e137]: WAVE · مَوْجَة
                  - generic [ref=e138]:
                    - generic [ref=e139]: "03"
                    - generic [ref=e140]: Vertical
                - button "04 Arc" [ref=e141] [cursor=pointer]:
                  - region [ref=e143]:
                    - img [ref=e144]:
                      - generic [ref=e146]:
                        - generic [ref=e147]: WAVE
                        - generic [ref=e149]: مَوْجَة
                      - generic [ref=e160]: 4 coverage / clipping warnings
                      - generic [ref=e162]: WAVE · مَوْجَة
                  - generic [ref=e163]:
                    - generic [ref=e164]: "04"
                    - generic [ref=e165]: Arc
                - button "05 Circular seal" [pressed] [ref=e166] [cursor=pointer]:
                  - region [ref=e168]:
                    - img [ref=e169]:
                      - generic [ref=e171]:
                        - generic [ref=e172]: WAVE
                        - generic [ref=e174]: مَوْجَة
                      - generic [ref=e187]: 4 coverage / clipping warnings
                      - generic [ref=e189]: WAVE · مَوْجَة
                  - generic [ref=e190]:
                    - generic [ref=e191]: "05"
                    - generic [ref=e192]: Circular seal
                - button "06 Wave" [ref=e193] [cursor=pointer]:
                  - region [ref=e195]:
                    - img [ref=e196]:
                      - generic [ref=e198]:
                        - generic [ref=e199]: WAVE
                        - generic [ref=e201]: مَوْجَة
                      - generic [ref=e212]: 4 coverage / clipping warnings
                      - generic [ref=e214]: WAVE · مَوْجَة
                  - generic [ref=e215]:
                    - generic [ref=e216]: "06"
                    - generic [ref=e217]: Wave
                - button "07 Ribbon" [ref=e218] [cursor=pointer]:
                  - region [ref=e220]:
                    - img [ref=e221]:
                      - generic [ref=e223]:
                        - generic [ref=e224]: WAVE
                        - generic [ref=e226]: مَوْجَة
                      - generic [ref=e237]: 4 coverage / clipping warnings
                      - generic [ref=e239]: WAVE · مَوْجَة
                  - generic [ref=e240]:
                    - generic [ref=e241]: "07"
                    - generic [ref=e242]: Ribbon
                - button "08 Perspective" [ref=e243] [cursor=pointer]:
                  - region [ref=e245]:
                    - img [ref=e246]:
                      - generic [ref=e248]:
                        - generic [ref=e249]: WAVE
                        - generic [ref=e251]: مَوْجَة
                      - generic [ref=e262]: 4 coverage / clipping warnings
                      - generic [ref=e264]: WAVE · مَوْجَة
                  - generic [ref=e265]:
                    - generic [ref=e266]: "08"
                    - generic [ref=e267]: Perspective
                - button "09 Cylinder" [ref=e268] [cursor=pointer]:
                  - region [ref=e270]:
                    - img [ref=e271]:
                      - generic [ref=e273]:
                        - generic [ref=e274]: WAVE
                        - generic [ref=e276]: مَوْجَة
                      - generic [ref=e288]: 4 coverage / clipping warnings
                      - generic [ref=e290]: WAVE · مَوْجَة
                  - generic [ref=e291]:
                    - generic [ref=e292]: "09"
                    - generic [ref=e293]: Cylinder
                - button "10 Extrusion" [ref=e294] [cursor=pointer]:
                  - region [ref=e296]:
                    - img [ref=e297]:
                      - generic [ref=e299]:
                        - generic [ref=e300]: WAVE
                        - generic [ref=e302]: مَوْجَة
                      - generic [ref=e423]: 4 coverage / clipping warnings
                      - generic [ref=e425]: WAVE · مَوْجَة
                  - generic [ref=e426]:
                    - generic [ref=e427]: "10"
                    - generic [ref=e428]: Extrusion
                - button "11 Overlap" [ref=e429] [cursor=pointer]:
                  - region [ref=e431]:
                    - img [ref=e432]:
                      - generic [ref=e434]:
                        - generic [ref=e435]: WAVE
                        - generic [ref=e437]: مَوْجَة
                      - generic [ref=e457]: 4 coverage / clipping warnings
                      - generic [ref=e459]: WAVE · مَوْجَة
                  - generic [ref=e460]:
                    - generic [ref=e461]: "11"
                    - generic [ref=e462]: Overlap
                - button "12 Motion" [ref=e463] [cursor=pointer]:
                  - region [ref=e465]:
                    - img [ref=e466]:
                      - generic [ref=e468]:
                        - generic [ref=e469]: WAVE
                        - generic [ref=e471]: مَوْجَة
                      - generic [ref=e482]: 4 coverage / clipping warnings
                      - generic [ref=e484]: WAVE · مَوْجَة
                  - generic [ref=e485]:
                    - generic [ref=e486]: "12"
                    - generic [ref=e487]: Motion
            - generic [ref=e488]:
              - generic [ref=e489]: Treatment parameters
              - generic [ref=e492] [cursor=pointer]:
                - checkbox "Link top & bottom radii" [ref=e493]
                - generic [ref=e494]: Link top & bottom radii
              - generic [ref=e495]:
                - generic [ref=e496]:
                  - generic [ref=e497]: Radius
                  - button "Reset Radius" [ref=e498] [cursor=pointer]: Reset
                - generic [ref=e499]:
                  - slider "Radius" [ref=e500]: "75"
                  - spinbutton "Radius" [ref=e502]: "75"
              - generic [ref=e503]:
                - generic [ref=e504]:
                  - generic [ref=e505]: Top arc radius
                  - button "Reset Top arc radius" [ref=e506] [cursor=pointer]: Reset
                - generic [ref=e507]:
                  - slider "Top arc radius" [ref=e508]: "75"
                  - spinbutton "Top arc radius" [ref=e510]: "75"
              - generic [ref=e511]:
                - generic [ref=e512]:
                  - generic [ref=e513]: Bottom arc radius
                  - button "Reset Bottom arc radius" [ref=e514] [cursor=pointer]: Reset
                - generic [ref=e515]:
                  - slider "Bottom arc radius" [ref=e516]: "120"
                  - spinbutton "Bottom arc radius" [ref=e518]: "120"
              - generic [ref=e519]:
                - generic [ref=e520]:
                  - generic [ref=e521]: Top start angle
                  - button "Reset Top start angle" [ref=e522] [cursor=pointer]: Reset
                - generic [ref=e523]:
                  - slider "Top start angle" [ref=e524]: "-90"
                  - generic [ref=e525]:
                    - spinbutton "Top start angle" [ref=e526]: "-90"
                    - generic [ref=e527]: °
              - generic [ref=e528]:
                - generic [ref=e529]:
                  - generic [ref=e530]: Top arc direction
                  - button "Reset Top arc direction" [ref=e531] [cursor=pointer]: Reset
                - group "Top arc direction" [ref=e532]:
                  - button "Clockwise" [pressed] [ref=e533] [cursor=pointer]
                  - button "Counterclockwise" [ref=e534] [cursor=pointer]
              - generic [ref=e535]:
                - generic [ref=e536]:
                  - generic [ref=e537]: Bottom start angle
                  - button "Reset Bottom start angle" [ref=e538] [cursor=pointer]: Reset
                - generic [ref=e539]:
                  - slider "Bottom start angle" [ref=e540]: "90"
                  - generic [ref=e541]:
                    - spinbutton "Bottom start angle" [ref=e542]: "90"
                    - generic [ref=e543]: °
              - generic [ref=e544]:
                - generic [ref=e545]:
                  - generic [ref=e546]: Bottom arc direction
                  - button "Reset Bottom arc direction" [ref=e547] [cursor=pointer]: Reset
                - group "Bottom arc direction" [ref=e548]:
                  - button "Clockwise" [ref=e549] [cursor=pointer]
                  - button "Counterclockwise" [pressed] [ref=e550] [cursor=pointer]
              - generic [ref=e551]:
                - generic [ref=e552]:
                  - generic [ref=e553]: Arabic arc position
                  - button "Reset Arabic arc position" [ref=e554] [cursor=pointer]: Reset
                - group "Arabic arc position" [ref=e555]:
                  - button "Arabic top · English bottom" [pressed] [ref=e556] [cursor=pointer]
                  - button "Arabic bottom · English top" [ref=e557] [cursor=pointer]
        - region "Comparison view" [ref=e558]:
          - generic [ref=e559]:
            - group "Comparison actions" [ref=e560]:
              - button "Pin as A" [ref=e561] [cursor=pointer]
              - button "Swap A / B" [ref=e562] [cursor=pointer]
              - button "Mark first failure" [ref=e563] [cursor=pointer]
              - button "Undo" [ref=e564] [cursor=pointer]
              - button "Redo" [disabled] [ref=e565]
              - button "Reset" [ref=e566] [cursor=pointer]
            - group "Guides" [ref=e567]:
              - button "Baseline" [ref=e568] [cursor=pointer]
              - button "Bounds" [ref=e569] [cursor=pointer]
              - button "Joins" [ref=e570] [cursor=pointer]
              - button "Path" [ref=e571] [cursor=pointer]
              - button "Grid" [ref=e572] [cursor=pointer]
              - button "Circle" [ref=e573] [cursor=pointer]
          - generic [ref=e574]:
            - figure "A — Pinned proof" [ref=e575]:
              - region "Typography proof" [ref=e578]:
                - img "WAVE مَوْجَة" [ref=e579]:
                  - generic [ref=e581]:
                    - generic "WAVE" [ref=e582]
                    - generic "مَوْجَة" [ref=e584]
                  - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e597]: 4 coverage / clipping warnings
                  - generic [ref=e599]: WAVE · مَوْجَة
                - list [ref=e600]:
                  - listitem [ref=e601]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                  - listitem [ref=e602]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                  - listitem [ref=e603]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                  - listitem [ref=e604]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
            - figure "B — Working proof" [ref=e605]:
              - region "Typography proof" [ref=e608]:
                - img "WAVE مَوْجَة" [ref=e609]:
                  - generic [ref=e611]:
                    - generic "WAVE" [ref=e612]
                    - generic "مَوْجَة" [ref=e614]
                  - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e627]: 4 coverage / clipping warnings
                  - generic [ref=e629]: WAVE · مَوْجَة
                - list [ref=e630]:
                  - listitem [ref=e631]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                  - listitem [ref=e632]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                  - listitem [ref=e633]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                  - listitem [ref=e634]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
          - region "Featured exercise — The Circular Wordmark" [ref=e635]:
            - generic [ref=e636]:
              - generic [ref=e637]:
                - heading "Featured exercise — The Circular Wordmark" [level=3] [ref=e638]
                - paragraph [ref=e639]: Which version preserves the vowel marks, the opening of the A and comfortable space at the rim?
              - generic [ref=e640] [cursor=pointer]:
                - checkbox "Hide A / B labels (blind test)" [ref=e641]
                - generic [ref=e642]: Hide A / B labels (blind test)
            - generic [ref=e643]:
              - generic [ref=e644]:
                - generic [ref=e645]:
                  - generic [ref=e646]: A — Pinned proof · 64 px
                  - region "Typography proof" [ref=e648]:
                    - img "WAVE مَوْجَة" [ref=e649]:
                      - generic [ref=e651]:
                        - generic "WAVE" [ref=e652]
                        - generic "مَوْجَة" [ref=e654]
                      - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e667]: 4 coverage / clipping warnings
                      - generic [ref=e669]: WAVE · مَوْجَة
                    - list [ref=e670]:
                      - listitem [ref=e671]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                      - listitem [ref=e672]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                      - listitem [ref=e673]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                      - listitem [ref=e674]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
                - generic [ref=e675]:
                  - generic [ref=e676]: B — Working proof · 64 px
                  - region "Typography proof" [ref=e678]:
                    - img "WAVE مَوْجَة" [ref=e679]:
                      - generic [ref=e681]:
                        - generic "WAVE" [ref=e682]
                        - generic "مَوْجَة" [ref=e684]
                      - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e697]: 4 coverage / clipping warnings
                      - generic [ref=e699]: WAVE · مَوْجَة
                    - list [ref=e700]:
                      - listitem [ref=e701]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                      - listitem [ref=e702]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                      - listitem [ref=e703]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                      - listitem [ref=e704]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
              - generic [ref=e705]:
                - generic [ref=e706]:
                  - generic [ref=e707]: A — Pinned proof · 240 px
                  - region "Typography proof" [ref=e709]:
                    - img "WAVE مَوْجَة" [ref=e710]:
                      - generic [ref=e712]:
                        - generic "WAVE" [ref=e713]
                        - generic "مَوْجَة" [ref=e715]
                      - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e728]: 4 coverage / clipping warnings
                      - generic [ref=e730]: WAVE · مَوْجَة
                    - list [ref=e731]:
                      - listitem [ref=e732]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                      - listitem [ref=e733]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                      - listitem [ref=e734]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                      - listitem [ref=e735]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
                - generic [ref=e736]:
                  - generic [ref=e737]: B — Working proof · 240 px
                  - region "Typography proof" [ref=e739]:
                    - img "WAVE مَوْجَة" [ref=e740]:
                      - generic [ref=e742]:
                        - generic "WAVE" [ref=e743]
                        - generic "مَوْجَة" [ref=e745]
                      - generic "Missing glyph for \"W\" (U+0057) in IBM Plex Sans. Missing glyph for \"A\" (U+0041) in IBM Plex Sans. Missing glyph for \"V\" (U+0056) in IBM Plex Sans. Missing glyph for \"E\" (U+0045) in IBM Plex Sans." [ref=e758]: 4 coverage / clipping warnings
                      - generic [ref=e760]: WAVE · مَوْجَة
                    - list [ref=e761]:
                      - listitem [ref=e762]: Missing glyph for "W" (U+0057) in IBM Plex Sans.
                      - listitem [ref=e763]: Missing glyph for "A" (U+0041) in IBM Plex Sans.
                      - listitem [ref=e764]: Missing glyph for "V" (U+0056) in IBM Plex Sans.
                      - listitem [ref=e765]: Missing glyph for "E" (U+0045) in IBM Plex Sans.
            - paragraph [ref=e766]: "Example critique (for reference, not reader data): At radius 55, the kasra and fatha crowd the outer rim; at radius 75, the counter of A stays open."
      - generic [ref=e767]:
        - button "Controls" [ref=e768] [cursor=pointer]
        - button "Glyphs & Fonts" [ref=e769] [cursor=pointer]
```

# Test source

```ts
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
  163 |   expect(geomB.bottomBox!.width).toBeGreaterThan(geomA.bottomBox!.width);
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
> 210 |   expect(afterBottomRadius.bottom).not.toEqual(initial.bottom);
      |                                        ^ Error: expect(received).not.toEqual(expected) // deep equality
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
  264 | 
  265 |   await openRailTab(page, /^Edit$/);
  266 |   const mixArInput = page.locator('#ctl-text-ar');
  267 |   await mixArInput.fill('مَوْجَةٌ وَقَمَرٌ');
  268 |   await waitForProofReady(proofB);
  269 | 
  270 |   const mixOutlines = await readArcOutlines(proofB);
  271 |   expect(mixOutlines.bottom.length).toBeGreaterThan(2);
  272 |   await expect(proofB.locator('.proof-run.proof-ar')).toHaveAttribute('lang', 'ar');
  273 |   await expect(proofB.locator('.proof-run.proof-ar')).toHaveAttribute('direction', 'rtl');
  274 |   await closeDrawerIfOpen(page);
  275 |   await testInfo.attach('seal-lower-arabic-mix.png', {
  276 |     body: await proofB.screenshot(),
  277 |     contentType: 'image/png',
  278 |   });
  279 | 
  280 |   // Switch to العربية mode
  281 |   await page.getByRole('group', { name: 'Practice mode' }).getByRole('button', { name: 'العربية', exact: true }).click();
  282 |   await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  283 |   await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  284 |   await waitForProofReady(proofB);
  285 | 
  286 |   await openRailTab(page, /المعالجات/);
  287 |   await page.locator('#ctl-arBottom button', { hasText: 'القوس السفلي' }).click();
  288 |   await waitForProofReady(proofB);
  289 |   await expect(proofB.locator('.proof-run.proof-ar')).toHaveAttribute('data-arc', 'bottom');
  290 | 
  291 |   await openRailTab(page, /^التحرير$/);
  292 |   await page.locator('#ctl-text').fill('نَجْمٌ وَبَحْرٌ');
  293 |   await waitForProofReady(proofB);
  294 |   const arOutlines = await readArcOutlines(proofB);
  295 |   expect(arOutlines.bottom.length).toBeGreaterThan(2);
  296 |   await closeDrawerIfOpen(page);
  297 |   await testInfo.attach('seal-lower-arabic-ar.png', {
  298 |     body: await proofB.screenshot(),
  299 |     contentType: 'image/png',
  300 |   });
  301 | });
  302 | 
  303 | test('A/B outlines, undo, redo, mark first failure, local save/reload/reopen, and exports', async ({
  304 |   page,
  305 | }, testInfo) => {
  306 |   await page.goto('/lab');
  307 |   const proofA = page.locator('#proof-a');
  308 |   const proofB = page.locator('#proof-b');
  309 |   await waitForProofReady(proofA);
  310 |   await waitForProofReady(proofB);
```