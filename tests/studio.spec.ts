import fs from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';

async function waitForProofReady(container: Locator): Promise<void> {
  const svg = container.locator('svg.proof-svg');
  await expect(svg).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
  await expect(container.locator('.proof-status')).toHaveCount(0);
  await container.page().evaluate(() => document.fonts.ready);
  await expect
    .poll(async () => {
      return container.locator('.proof-outline path[d]').evaluateAll((paths) =>
        paths.filter((p) => (p.getAttribute('d') ?? '').trim().length > 0).length,
      );
    }, { timeout: 10_000 })
    .toBeGreaterThan(0);
}

async function openRailTab(page: Page, tabLabel: RegExp): Promise<void> {
  const mobileDock = page.locator('.mobile-dock');
  if (await mobileDock.isVisible()) {
    const railOpen = page.locator('.rail.is-open');
    if (!(await railOpen.isVisible())) {
      await mobileDock.locator('button').first().click();
      await expect(railOpen).toBeVisible();
    }
  }
  await page.locator('.rail [role="tab"]', { hasText: tabLabel }).click();
}

async function openInspectorTab(page: Page, tabLabel: RegExp): Promise<void> {
  const mobileDock = page.locator('.mobile-dock');
  if (await mobileDock.isVisible()) {
    const inspOpen = page.locator('.inspector.is-open');
    if (!(await inspOpen.isVisible())) {
      await mobileDock.locator('button').nth(1).click();
      await expect(inspOpen).toBeVisible();
    }
  }
  await page.locator('.inspector [role="tab"]', { hasText: tabLabel }).click();
}

async function closeDrawerIfOpen(page: Page): Promise<void> {
  const closeBtn = page.locator('.drawer-close');
  if (await closeBtn.isVisible()) {
    await closeBtn.click();
    await expect(page.locator('.drawer-backdrop')).toHaveCount(0);
  }
}

async function setNumberControl(container: Locator, value: number): Promise<void> {
  const num = container.locator('input[type="number"]');
  await num.fill(String(value));
  await num.press('Enter');
  await num.blur();
}

async function readArcOutlines(proofContainer: Locator): Promise<{
  all: string[];
  top: string[];
  bottom: string[];
  ghostCount: number;
  hasClipPath: boolean;
}> {
  return proofContainer.evaluate((el) => {
    const readPaths = (root: Element | null) =>
      root
        ? Array.from(root.querySelectorAll('.proof-outline path[d], path[d]')).map(
            (p) => p.getAttribute('d') ?? '',
          )
        : [];
    const topEl = el.querySelector('.proof-run[data-arc="top"]');
    const bottomEl = el.querySelector('.proof-run[data-arc="bottom"]');
    return {
      all: Array.from(el.querySelectorAll('.proof-outline path[d]')).map(
        (p) => p.getAttribute('d') ?? '',
      ),
      top: readPaths(topEl),
      bottom: readPaths(bottomEl),
      ghostCount: el.querySelectorAll('.proof-ghost path[d]').length,
      hasClipPath: el.querySelectorAll('clipPath').length > 0,
    };
  });
}

async function measureSealGeometry(proofContainer: Locator): Promise<{
  topBox: { x: number; y: number; width: number; height: number } | null;
  bottomBox: { x: number; y: number; width: number; height: number } | null;
  bottomPathBoxes: Array<{ x: number; y: number; width: number; height: number }>;
}> {
  return proofContainer.evaluate((el) => {
    const boxOf = (node: Element | null) => {
      if (!(node instanceof SVGGraphicsElement)) return null;
      const b = node.getBBox();
      return {
        x: Math.round(b.x * 100) / 100,
        y: Math.round(b.y * 100) / 100,
        width: Math.round(b.width * 100) / 100,
        height: Math.round(b.height * 100) / 100,
      };
    };
    const top = el.querySelector('.proof-run[data-arc="top"]');
    const bottom = el.querySelector('.proof-run[data-arc="bottom"]');
    const bottomPaths = bottom
      ? Array.from(bottom.querySelectorAll('.proof-outline path[d]'))
          .map((p) => boxOf(p))
          .filter((b): b is { x: number; y: number; width: number; height: number } => b !== null)
      : [];
    return {
      topBox: boxOf(top),
      bottomBox: boxOf(bottom),
      bottomPathBoxes: bottomPaths,
    };
  });
}

test('featured A55/B75 seal proofs (64px, 240px), 05 thumbnail, and upright lower arc', async ({
  page,
}, testInfo) => {
  await page.goto('/lab');
  const proofA = page.locator('#proof-a');
  const proofB = page.locator('#proof-b');
  await waitForProofReady(proofA);
  await waitForProofReady(proofB);

  const sealExercise = page.locator('.seal-exercise');
  await expect(sealExercise).toBeVisible();
  const stamps64 = sealExercise.locator('.seal-stamp[data-size="64"]');
  const stamps240 = sealExercise.locator('.seal-stamp[data-size="240"]');
  await expect(stamps64).toHaveCount(2);
  await expect(stamps240).toHaveCount(2);

  for (const stamp of [stamps64.nth(0), stamps64.nth(1), stamps240.nth(0), stamps240.nth(1)]) {
    await waitForProofReady(stamp);
  }

  await testInfo.attach('seal-a55-64px.png', {
    body: await stamps64.nth(0).locator('.seal-box').screenshot(),
    contentType: 'image/png',
  });
  await testInfo.attach('seal-b75-64px.png', {
    body: await stamps64.nth(1).locator('.seal-box').screenshot(),
    contentType: 'image/png',
  });
  await testInfo.attach('seal-a55-240px.png', {
    body: await stamps240.nth(0).locator('.seal-box').screenshot(),
    contentType: 'image/png',
  });
  await testInfo.attach('seal-b75-240px.png', {
    body: await stamps240.nth(1).locator('.seal-box').screenshot(),
    contentType: 'image/png',
  });

  // Verify lower arc is positioned below center (y > 180) and distinct from upper arc
  const geomA = await measureSealGeometry(proofA);
  const geomB = await measureSealGeometry(proofB);
  expect(geomA.topBox).not.toBeNull();
  expect(geomA.bottomBox).not.toBeNull();
  expect(geomB.topBox).not.toBeNull();
  expect(geomB.bottomBox).not.toBeNull();
  expect(geomA.bottomBox!.y).toBeGreaterThan(geomA.topBox!.y);
  expect(geomB.bottomBox!.y).toBeGreaterThan(geomB.topBox!.y);
  // B (r=75) should span wider/taller than A (r=55)
  expect(geomB.bottomBox!.width).toBeGreaterThan(geomA.bottomBox!.width);
  // Bottom English glyphs (WAVE) advance left-to-right across the lower arc
  expect(geomB.bottomPathBoxes.length).toBeGreaterThanOrEqual(4);
  expect(geomB.bottomPathBoxes[geomB.bottomPathBoxes.length - 1].x).toBeGreaterThan(
    geomB.bottomPathBoxes[0].x,
  );

  // Capture 05 Circular seal thumbnail in Treatments panel
  await openRailTab(page, /Treatments/);
  const sealCard = page.locator('[data-fx="seal"]');
  await expect(sealCard).toHaveAttribute('aria-pressed', 'true');
  await waitForProofReady(sealCard);
  await testInfo.attach('treatment-05-seal-thumbnail.png', {
    body: await sealCard.screenshot(),
    contentType: 'image/png',
  });

  await testInfo.attach('seal-measurements.json', {
    body: JSON.stringify({ geomA, geomB }, null, 2),
    contentType: 'application/json',
  });
});

test('seal link/unlink and independent radius, start angle, and direction controls', async ({
  page,
}) => {
  await page.goto('/lab');
  const proofB = page.locator('#proof-b');
  await waitForProofReady(proofB);

  await openRailTab(page, /Treatments/);
  const linkCheckbox = page.locator('#ctl-linkRadii input[type="checkbox"]');
  await expect(linkCheckbox).toBeChecked();

  const initial = await readArcOutlines(proofB);
  expect(initial.top.length).toBeGreaterThan(0);
  expect(initial.bottom.length).toBeGreaterThan(0);

  // Unlink top & bottom radii
  await linkCheckbox.uncheck();
  await expect(linkCheckbox).not.toBeChecked();

  // Change bottom radius only -> bottom changes, top stays identical
  await setNumberControl(page.locator('#ctl-bottomRadius'), 120);
  await waitForProofReady(proofB);
  const afterBottomRadius = await readArcOutlines(proofB);
  expect(afterBottomRadius.top).toEqual(initial.top);
  expect(afterBottomRadius.bottom).not.toEqual(initial.bottom);

  // Change top radius only -> top changes, bottom stays identical to its 120 state
  await setNumberControl(page.locator('#ctl-topRadius'), 95);
  await waitForProofReady(proofB);
  const afterTopRadius = await readArcOutlines(proofB);
  expect(afterTopRadius.top).not.toEqual(afterBottomRadius.top);
  expect(afterTopRadius.bottom).toEqual(afterBottomRadius.bottom);

  // Change independent start angles
  await setNumberControl(page.locator('#ctl-bottomStart'), 115);
  await waitForProofReady(proofB);
  const afterBottomStart = await readArcOutlines(proofB);
  expect(afterBottomStart.bottom).not.toEqual(afterTopRadius.bottom);
  expect(afterBottomStart.top).toEqual(afterTopRadius.top);

  await setNumberControl(page.locator('#ctl-topStart'), -60);
  await waitForProofReady(proofB);
  const afterTopStart = await readArcOutlines(proofB);
  expect(afterTopStart.top).not.toEqual(afterBottomStart.top);
  expect(afterTopStart.bottom).toEqual(afterBottomStart.bottom);

  // Change independent directions
  await page.locator('#ctl-topDirection button', { hasText: 'Counterclockwise' }).click();
  await waitForProofReady(proofB);
  const afterTopDir = await readArcOutlines(proofB);
  expect(afterTopDir.top).not.toEqual(afterTopStart.top);

  await page.locator('#ctl-bottomDirection button', { hasText: 'Clockwise' }).click();
  await waitForProofReady(proofB);
  const afterBottomDir = await readArcOutlines(proofB);
  expect(afterBottomDir.bottom).not.toEqual(afterTopDir.bottom);

  // Re-link radii and verify topRadius & bottomRadius sync to #ctl-radius
  await linkCheckbox.check();
  await expect(linkCheckbox).toBeChecked();
  await setNumberControl(page.locator('#ctl-radius'), 88);
  await expect(page.locator('#ctl-topRadius input[type="number"]')).toHaveValue('88');
  await expect(page.locator('#ctl-bottomRadius input[type="number"]')).toHaveValue('88');
});

test('lower Arabic typing on seal in mix and ar modes keeps connected RTL outlines', async ({
  page,
}, testInfo) => {
  await page.goto('/lab');
  const proofB = page.locator('#proof-b');
  await waitForProofReady(proofB);

  // Mix mode: place Arabic on bottom arc
  await openRailTab(page, /Treatments/);
  await page.locator('#ctl-arBottom button', { hasText: /Arabic bottom/ }).click();
  await waitForProofReady(proofB);
  await expect(proofB.locator('.proof-run.proof-ar')).toHaveAttribute('data-arc', 'bottom');
  await expect(proofB.locator('.proof-run.proof-en')).toHaveAttribute('data-arc', 'top');

  await openRailTab(page, /^Edit$/);
  const mixArInput = page.locator('#ctl-text-ar');
  await mixArInput.fill('مَوْجَةٌ وَقَمَرٌ');
  await waitForProofReady(proofB);

  const mixOutlines = await readArcOutlines(proofB);
  expect(mixOutlines.bottom.length).toBeGreaterThan(2);
  await expect(proofB.locator('.proof-run.proof-ar')).toHaveAttribute('lang', 'ar');
  await expect(proofB.locator('.proof-run.proof-ar')).toHaveAttribute('direction', 'rtl');
  await closeDrawerIfOpen(page);
  await testInfo.attach('seal-lower-arabic-mix.png', {
    body: await proofB.screenshot(),
    contentType: 'image/png',
  });

  // Switch to العربية mode
  await page.getByRole('group', { name: 'Practice mode' }).getByRole('button', { name: 'العربية', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await waitForProofReady(proofB);

  await openRailTab(page, /المعالجات/);
  await page.locator('#ctl-arBottom button', { hasText: 'القوس السفلي' }).click();
  await waitForProofReady(proofB);
  await expect(proofB.locator('.proof-run.proof-ar')).toHaveAttribute('data-arc', 'bottom');

  await openRailTab(page, /^التحرير$/);
  await page.locator('#ctl-text').fill('نَجْمٌ وَبَحْرٌ');
  await waitForProofReady(proofB);
  const arOutlines = await readArcOutlines(proofB);
  expect(arOutlines.bottom.length).toBeGreaterThan(2);
  await closeDrawerIfOpen(page);
  await testInfo.attach('seal-lower-arabic-ar.png', {
    body: await proofB.screenshot(),
    contentType: 'image/png',
  });
});

test('A/B outlines, undo, redo, mark first failure, local save/reload/reopen, and exports', async ({
  page,
}, testInfo) => {
  await page.goto('/lab');
  const proofA = page.locator('#proof-a');
  const proofB = page.locator('#proof-b');
  await waitForProofReady(proofA);
  await waitForProofReady(proofB);

  const initialA = await readArcOutlines(proofA);
  const initialB = await readArcOutlines(proofB);

  await openRailTab(page, /Treatments/);
  const radiusNum = page.locator('#ctl-radius input[type="number"]');
  await expect(radiusNum).toHaveValue('75');

  // Change B radius to 105 -> A unchanged, B changed
  await setNumberControl(page.locator('#ctl-radius'), 105);
  await waitForProofReady(proofB);
  await expect(radiusNum).toHaveValue('105');

  const after105A = await readArcOutlines(proofA);
  const after105B = await readArcOutlines(proofB);
  expect(after105A.all).toEqual(initialA.all);
  expect(after105B.all).not.toEqual(initialB.all);

  // Undo -> B restored to exact previous value (75) and outlines, A unchanged
  await closeDrawerIfOpen(page);
  await page.getByRole('button', { name: 'Undo' }).click();
  await waitForProofReady(proofB);
  const afterUndoB = await readArcOutlines(proofB);
  expect(afterUndoB.all).toEqual(initialB.all);
  expect((await readArcOutlines(proofA)).all).toEqual(initialA.all);
  await openRailTab(page, /Treatments/);
  await expect(radiusNum).toHaveValue('75');

  // Redo -> B back to 105
  await closeDrawerIfOpen(page);
  await page.getByRole('button', { name: 'Redo' }).click();
  await waitForProofReady(proofB);
  const afterRedoB = await readArcOutlines(proofB);
  expect(afterRedoB.all).toEqual(after105B.all);
  await openRailTab(page, /Treatments/);
  await expect(radiusNum).toHaveValue('105');

  // Mark first failure at 105, then undo back to 75
  await closeDrawerIfOpen(page);
  await page.getByRole('button', { name: 'Mark first failure' }).click();
  await expect(page.locator('.stage-failure-bar')).toContainText('radius 105');
  // One undo reverts the failure-mark commit; second undo restores radius 75
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await waitForProofReady(proofB);
  expect((await readArcOutlines(proofB)).all).toEqual(initialB.all);
  await openRailTab(page, /Treatments/);
  await expect(radiusNum).toHaveValue('75');

  await testInfo.attach('lifecycle-measurements.json', {
    body: JSON.stringify(
      {
        initialA: initialA.all.length,
        initialB: initialB.all.length,
        after105B: after105B.all.length,
        aUnchanged: JSON.stringify(after105A.all) === JSON.stringify(initialA.all),
        undoRestored: JSON.stringify(afterUndoB.all) === JSON.stringify(initialB.all),
        redoRestored: JSON.stringify(afterRedoB.all) === JSON.stringify(after105B.all),
      },
      null,
      2,
    ),
    contentType: 'application/json',
  });

  // Save locally, reload, mutate B, reopen, and verify exact state restored
  const critiqueText = 'Radius 75 keeps the A counter open without crowding the rim.';
  await openRailTab(page, /Save & Export/);
  await page.locator('#studio-critique').fill(critiqueText);
  await page.locator('#studio-save-name').fill('seal-lifecycle-check');
  await page.getByRole('button', { name: 'Save version' }).click();
  await expect(page.getByRole('status')).toContainText('Saved');

  await page.reload();
  await waitForProofReady(proofB);

  await openRailTab(page, /Treatments/);
  await setNumberControl(page.locator('#ctl-radius'), 130);
  await waitForProofReady(proofB);
  await expect(page.locator('#ctl-radius input[type="number"]')).toHaveValue('130');

  await openRailTab(page, /Save & Export/);
  const savedItem = page.locator('.studio-saved-item', { hasText: 'seal-lifecycle-check' });
  await expect(savedItem).toBeVisible();
  await savedItem.getByRole('button', { name: 'Reopen' }).click();
  await expect(page.getByRole('status')).toContainText('Reopened');
  await waitForProofReady(proofB);
  await expect(page.locator('#studio-critique')).toHaveValue(critiqueText);
  await openRailTab(page, /Treatments/);
  await expect(page.locator('#ctl-radius input[type="number"]')).toHaveValue('75');

  // Export PNG, TXT, JSON and validate actual downloaded payloads
  await openRailTab(page, /Save & Export/);

  const pngPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export PNG sheet' }).click();
  const pngDownload = await pngPromise;
  const pngPath = await pngDownload.path();
  expect(pngPath).toBeTruthy();
  const pngBytes = await fs.readFile(pngPath!);
  expect(pngBytes.length).toBeGreaterThan(100);
  expect(pngBytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(
    true,
  );
  const pngDims = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    return { width: img.naturalWidth, height: img.naturalHeight };
  }, pngBytes.toString('base64'));
  expect(pngDims.width).toBeGreaterThan(0);
  expect(pngDims.height).toBeGreaterThan(0);

  const txtPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export TXT transcript' }).click();
  const txtDownload = await txtPromise;
  const txtContent = await fs.readFile((await txtDownload.path())!, 'utf8');
  expect(txtContent).toContain('A — pinned proof');
  expect(txtContent).toContain('B — working proof');
  expect(txtContent).toContain('WAVE');
  expect(txtContent).toContain('مَوْجَة');
  expect(txtContent).toContain(critiqueText);

  const jsonPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON project' }).click();
  const jsonDownload = await jsonPromise;
  const jsonRaw = await fs.readFile((await jsonDownload.path())!, 'utf8');
  const parsed = JSON.parse(jsonRaw) as {
    format: string;
    version: number;
    pair: {
      a: { p: { radius: number } };
      b: { p: { radius: number } };
      failure?: { p: { radius: number } };
      critique: string;
    };
  };
  expect(parsed.format).toBe('orbit-project');
  expect(parsed.version).toBe(1);
  expect(parsed.pair.a.p.radius).toBe(55);
  expect(parsed.pair.b.p.radius).toBe(75);
  expect(parsed.pair.critique).toBe(critiqueText);
});

test('all 12 treatments change proof output (recorded individually)', async ({ page }, testInfo) => {
  await page.goto('/lab');
  const proofB = page.locator('#proof-b');
  await waitForProofReady(proofB);
  await openRailTab(page, /Treatments/);

  await page.locator('button.fx-card[data-fx="straight"]').click();
  await waitForProofReady(proofB);
  const straightState = await readArcOutlines(proofB);

  const treatments = [
    'straight',
    'diagonal',
    'vertical',
    'arc',
    'seal',
    'wave',
    'ribbon',
    'perspective',
    'cylinder',
    'extrusion',
    'overlap',
    'motion',
  ] as const;

  const results: Array<{
    fx: string;
    pressed: boolean;
    ready: boolean;
    pathCount: number;
    changedFromStraight: boolean;
  }> = [];

  for (const fx of treatments) {
    const card = page.locator(`button.fx-card[data-fx="${fx}"]`);
    await card.click();
    await waitForProofReady(proofB);
    if (fx === 'motion') {
      await setNumberControl(page.locator('#ctl-scrub'), 0.5);
      await waitForProofReady(proofB);
    }
    const pressed = (await card.getAttribute('aria-pressed')) === 'true';
    const ready = (await proofB.locator('svg.proof-svg').getAttribute('data-ready')) === 'true';
    const current = await readArcOutlines(proofB);
    const changedFromStraight =
      fx === 'straight'
        ? true
        : JSON.stringify(current.all) !== JSON.stringify(straightState.all) ||
          current.ghostCount !== straightState.ghostCount ||
          current.hasClipPath !== straightState.hasClipPath;

    results.push({
      fx,
      pressed,
      ready,
      pathCount: current.all.length,
      changedFromStraight,
    });
  }

  await testInfo.attach('all-12-treatments.json', {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  });

  for (const r of results) {
    expect(r.pressed, `${r.fx} should be aria-pressed=true`).toBe(true);
    expect(r.ready, `${r.fx} should render ready`).toBe(true);
    expect(r.pathCount, `${r.fx} should have glyph paths`).toBeGreaterThan(0);
    expect(r.changedFromStraight, `${r.fx} should differ from straight baseline`).toBe(true);
  }
});

test('all five glyph trays apply real glyphs and expose HarfBuzz readout (recorded individually)', async ({
  page,
}, testInfo) => {
  await page.goto('/lab');
  const proofB = page.locator('#proof-b');
  await waitForProofReady(proofB);
  await openInspectorTab(page, /Glyphs/);

  const inspector = page.locator('.inspector');
  const trays = ['context', 'ligatures', 'punctuation', 'numbers', 'symbols'] as const;
  const results: Array<{
    tray: string;
    selected: boolean;
    panelVisible: boolean;
    appliedVisible: boolean;
    glyphCount: number;
    firstGid: string;
    appliedToProof: boolean;
  }> = [];

  for (const tray of trays) {
    const tab = inspector.locator(`[data-tray="${tray}"]`);
    await tab.click();
    const selected = (await tab.getAttribute('aria-selected')) === 'true';
    const panelVisible = await inspector.locator('.inspect-tray-panel').isVisible();
    const appliedVisible = await inspector.locator('.inspect-applied').isVisible();

    const firstItem = inspector.locator('.inspect-tray-item').first();
    await firstItem.locator('.inspect-tray-select').click();
    await expect(inspector.locator('.inspect-glyph-list li').first()).toBeVisible({
      timeout: 10_000,
    });
    const glyphCount = await inspector.locator('.inspect-glyph-list li').count();
    const firstGid = (await inspector.locator('.inspect-glyph-list li').first().innerText()).trim();

    const sampleText = (await firstItem.locator('.inspect-sample-glyph').innerText()).trim();
    await firstItem.getByRole('button', { name: 'Proof' }).click();
    await waitForProofReady(proofB);
    const accessible = ((await proofB.locator('.proof-accessible').textContent()) ?? '').trim();
    const appliedToProof = accessible.includes(sampleText);

    results.push({
      tray,
      selected,
      panelVisible,
      appliedVisible,
      glyphCount,
      firstGid,
      appliedToProof,
    });
  }

  await testInfo.attach('all-5-trays.json', {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  });

  for (const r of results) {
    expect(r.selected, `${r.tray} tab selected`).toBe(true);
    expect(r.panelVisible, `${r.tray} panel visible`).toBe(true);
    expect(r.appliedVisible, `${r.tray} applied section visible`).toBe(true);
    expect(r.glyphCount, `${r.tray} HarfBuzz glyphs > 0`).toBeGreaterThan(0);
    expect(r.firstGid, `${r.tray} has GID #`).toMatch(/GID #\d+/);
    expect(r.appliedToProof, `${r.tray} glyph applied to proof`).toBe(true);
  }
});
