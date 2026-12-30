import { expect, test, type Page } from '@playwright/test';
import { lessons, links } from '../features/lessons/data';
import statusLedger from '../features/lessons/status.json' with { type: 'json' };

type LedgerEntry = { status: number | null; date: string; note: string };
const LEDGER = statusLedger as Record<string, LedgerEntry>;

const EFFECTS_KEYS = new Set([
  'fx', 'angle', 'radius', 'start', 'bend', 'topRadius', 'bottomRadius',
  'pairs', 'amplitude', 'wavelength', 'phase', 'perspective', 'cylinderRadius',
  'cylinderRotation', 'depth', 'depthAngle', 'light', 'offsetX', 'offsetY',
  'opacity', 'duration', 'hold', 'lineGap', 'view', 'scrub',
]);

async function waitForFontsAndProofs(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.proof-status')).toHaveCount(0);
  const svgCount = await page.locator('.proof-svg').count();
  if (svgCount > 0) {
    await expect(page.locator('.proof-svg[data-ready="true"]').first()).toBeVisible();
    await expect(page.locator('.proof-outline path').first()).toBeAttached();
  }
}

async function waitForSettledScroll(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve(Math.round(window.scrollY)));
        });
      }),
  );
}

function normalizeUrlForCompare(raw: string): string {
  try {
    const u = new URL(raw);
    u.hash = '';
    return u.toString().replace(/\/+$/, '');
  } catch {
    return raw.replace(/#.*$/, '').replace(/\/+$/, '');
  }
}

function allowedPopupUrls(expectedUrl: string): string[] {
  const allowed = [expectedUrl];
  const entry = LEDGER[expectedUrl];
  if (entry?.note) {
    const match = entry.note.match(/redirected to\s+(https?:\/\/\S+)/i);
    if (match?.[1]) allowed.push(match[1]);
  }
  return allowed;
}

test('all four routes load directly, refresh, keep html/main locale, and have no horizontal overflow', async ({ page }, testInfo) => {
  const routes: Array<{ path: '/en' | '/ar' | '/mix' | '/lab'; title: string; lang: 'en' | 'ar'; dir: 'ltr' | 'rtl' }> = [
    { path: '/en', title: 'English resources', lang: 'en', dir: 'ltr' },
    { path: '/ar', title: 'مراجع الحروف العربية', lang: 'ar', dir: 'rtl' },
    { path: '/mix', title: 'English + العربية', lang: 'en', dir: 'ltr' },
    { path: '/lab', title: 'Blank canvas', lang: 'en', dir: 'ltr' },
  ];

  const report: Array<Record<string, unknown>> = [];

  for (const r of routes) {
    await page.goto(r.path);
    await waitForFontsAndProofs(page);

    await expect(page.locator('.app-shell')).toHaveAttribute('data-route', r.path);
    await expect(page.locator('.nav a[aria-current="page"]')).toHaveAttribute('href', r.path);
    await expect(page.locator('#page')).toBeVisible();
    await expect(page.locator('#page')).toContainText(r.title);
    await expect(page.locator('html')).toHaveAttribute('lang', r.lang);
    await expect(page.locator('html')).toHaveAttribute('dir', r.dir);
    await expect(page.locator('main#page')).toHaveAttribute('lang', r.lang);
    await expect(page.locator('main#page')).toHaveAttribute('dir', r.dir);

    const loadMetrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(loadMetrics.scrollWidth).toBeLessThanOrEqual(loadMetrics.innerWidth);

    await page.reload();
    await waitForFontsAndProofs(page);

    await expect(page.locator('.nav a[aria-current="page"]')).toHaveAttribute('href', r.path);
    await expect(page.locator('html')).toHaveAttribute('lang', r.lang);
    await expect(page.locator('html')).toHaveAttribute('dir', r.dir);
    await expect(page.locator('main#page')).toHaveAttribute('lang', r.lang);
    await expect(page.locator('main#page')).toHaveAttribute('dir', r.dir);

    const reloadMetrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(reloadMetrics.scrollWidth).toBeLessThanOrEqual(reloadMetrics.innerWidth);

    report.push({
      route: r.path,
      lang: r.lang,
      dir: r.dir,
      load: loadMetrics,
      reload: reloadMetrics,
    });
  }

  await testInfo.attach('route-matrix-measurements.json', {
    body: JSON.stringify(report, null, 2),
    contentType: 'application/json',
  });
});

test('root replaces to lab, back/forward follows real routes, and lab mode switching updates html/main attributes', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/lab$/);
  await waitForFontsAndProofs(page);

  await page.getByRole('link', { name: /English Resources/ }).click();
  await expect(page).toHaveURL(/\/en$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/lab$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/en$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/lab$/);

  const modeGroup = page.locator('.studio-toolbar .studio-seg').first();

  await modeGroup.getByRole('button', { name: 'العربية' }).click();
  await expect(page.locator('.studio')).toHaveAttribute('data-mode', 'ar');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('main#page')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('main#page')).toHaveAttribute('dir', 'rtl');

  await modeGroup.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('.studio')).toHaveAttribute('data-mode', 'en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('main#page')).toHaveAttribute('lang', 'en');
  await expect(page.locator('main#page')).toHaveAttribute('dir', 'ltr');

  await modeGroup.getByRole('button', { name: /Mixed|ثنائي اللغة/ }).click();
  await expect(page.locator('.studio')).toHaveAttribute('data-mode', 'mix');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('main#page')).toHaveAttribute('lang', 'en');
  await expect(page.locator('main#page')).toHaveAttribute('dir', 'ltr');
});

test('mobile drawers open and close via touch, Escape, and restore focus to trigger', async ({ page, browser }, testInfo) => {
  const viewport = page.viewportSize();
  const needsMobileContext = !viewport || viewport.width > 960;
  const mobileCtx = needsMobileContext
    ? await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })
    : null;
  const targetPage = mobileCtx ? await mobileCtx.newPage() : page;

  try {
    await targetPage.goto('/lab');
    await waitForFontsAndProofs(targetPage);

    const dock = targetPage.locator('.mobile-dock');
    await expect(dock).toBeVisible();

    const controlsBtn = dock.locator('button').nth(0);
    const inspectBtn = dock.locator('button').nth(1);

    await controlsBtn.tap();
    await expect(targetPage.locator('.rail.is-open')).toBeVisible();
    const railFocused = await targetPage.evaluate(() => Boolean(document.activeElement?.closest('.rail')));
    expect(railFocused).toBe(true);

    await targetPage.keyboard.press('Escape');
    await expect(targetPage.locator('.rail.is-open')).toHaveCount(0);
    await expect(controlsBtn).toBeFocused();

    await inspectBtn.tap();
    await expect(targetPage.locator('.inspector.is-open')).toBeVisible();
    const inspectorFocused = await targetPage.evaluate(() => Boolean(document.activeElement?.closest('.inspector')));
    expect(inspectorFocused).toBe(true);

    await targetPage.keyboard.press('Escape');
    await expect(targetPage.locator('.inspector.is-open')).toHaveCount(0);
    await expect(inspectBtn).toBeFocused();

    await inspectBtn.tap();
    await expect(targetPage.locator('.inspector.is-open')).toBeVisible();
    await targetPage.locator('.inspector .drawer-close').tap();
    await expect(targetPage.locator('.inspector.is-open')).toHaveCount(0);
    await expect(inspectBtn).toBeFocused();

    await controlsBtn.tap();
    await expect(targetPage.locator('.rail.is-open')).toBeVisible();
    await targetPage.locator('.rail .drawer-close').tap();
    await expect(targetPage.locator('.rail.is-open')).toHaveCount(0);
    await expect(controlsBtn).toBeFocused();

    await testInfo.attach('mobile-drawer-check.json', {
      body: JSON.stringify({
        project: testInfo.project.name,
        testedWidth: 390,
        railOpenedAndEscaped: true,
        inspectorOpenedAndEscaped: true,
        closeButtonRestoredFocus: true,
        inspectorTouchCloseRestoredFocus: true,
      }, null, 2),
      contentType: 'application/json',
    });
  } finally {
    await mobileCtx?.close();
  }
});

for (const lesson of lessons) {
  test(`source link (${lesson.id}): verifies destination and popup`, async ({ page, context }, testInfo) => {
    await page.goto(`/${lesson.mode}`);
    const card = page.locator(`.lesson-entry[data-lesson="${lesson.id}"]`);
    const source = card.locator('.lesson-actions a');

    await expect(source).toHaveAttribute('href', lesson.url);
    await expect(source).toHaveAttribute('target', '_blank');

    const popupPromise = context.waitForEvent('page');
    await source.click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded', { timeout: 10_000 }).catch(() => {});

    const actualPopupUrl = popup.url();
    const allowed = allowedPopupUrls(lesson.url).map(normalizeUrlForCompare);
    const normalizedActual = normalizeUrlForCompare(actualPopupUrl);

    await testInfo.attach(`source-popup-${lesson.id}.json`, {
      body: JSON.stringify({
        lessonId: lesson.id,
        expectedUrl: lesson.url,
        actualPopupUrl,
        allowedNormalized: allowed,
        ledger: LEDGER[lesson.url] ?? null,
      }, null, 2),
      contentType: 'application/json',
    });

    await popup.close();
    expect(allowed.some((u) => normalizedActual === u || normalizedActual.startsWith(u))).toBe(true);
  });

  test(`try round-trip (${lesson.id}): loads preset, focuses control, and restores scroll and selection`, async ({ page }, testInfo) => {
    await page.goto(`/${lesson.mode}`);
    await waitForFontsAndProofs(page);

    const card = page.locator(`.lesson-entry[data-lesson="${lesson.id}"]`);
    const tryBtn = card.locator('.lesson-actions button');
    await tryBtn.scrollIntoViewIfNeeded();
    const beforeY = await waitForSettledScroll(page);

    await tryBtn.click();
    await expect(page).toHaveURL(/\/lab$/);
    await expect(page.locator('.studio')).toBeVisible();
    await expect(page.locator('.app-shell')).toHaveAttribute('data-selected-lesson', lesson.id);
    await waitForFontsAndProofs(page);

    const expectedMode = lesson.preset.doc.mode;
    const expectedScript: 'en' | 'ar' =
      expectedMode === 'ar' || lesson.preset.focus === 'text-ar' || lesson.preset.focus === 'ar' ? 'ar' : 'en';
    const expectedFx = lesson.preset.doc.fx;
    const expectedText = lesson.preset.doc[expectedScript].text;
    const expectedFont = lesson.preset.doc[expectedScript].font;

    // Verify mode, document locale, script, treatment, font, text, and active control BEFORE changing tabs.
    await expect(page.locator('.studio')).toHaveAttribute('data-mode', expectedMode);
    await expect(page.locator('html')).toHaveAttribute('lang', expectedMode === 'ar' ? 'ar' : 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', expectedMode === 'ar' ? 'rtl' : 'ltr');
    await expect(page.locator('main#page')).toHaveAttribute('lang', expectedMode === 'ar' ? 'ar' : 'en');
    await expect(page.locator('main#page')).toHaveAttribute('dir', expectedMode === 'ar' ? 'rtl' : 'ltr');

    if (expectedMode === 'mix') {
      const activeScriptBtn = page.locator('.studio-toolbar .studio-seg').nth(1).locator('button[aria-pressed="true"]');
      await expect(activeScriptBtn).toContainText(expectedScript === 'ar' ? 'العربية' : 'English');
    }

    await expect(page.locator('.proof-stage .proof').first()).toHaveAttribute('data-fx', expectedFx);
    await expect(page.locator(`.proof-stage .proof .proof-run.proof-${expectedScript}`).first()).toHaveAttribute('aria-label', expectedText);

    const focusKey = lesson.preset.focus;
    const isEffectControl = EFFECTS_KEYS.has(focusKey);
    const ctlId = focusKey === 'text' && expectedMode === 'mix'
      ? (expectedScript === 'ar' ? 'ctl-text-ar' : 'ctl-text-en')
      : `ctl-${focusKey}`;

    const ctlLocator = page.locator(`#${ctlId}`);
    await expect(ctlLocator).toBeVisible();

    const activeMatchesControl = await page.evaluate((id) => {
      const active = document.activeElement;
      const container = document.getElementById(id);
      return Boolean(active && container && (active === container || container.contains(active)));
    }, ctlId);
    expect(activeMatchesControl).toBe(true);
    const studioActive = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return {
        id: el?.id || null,
        tagName: el?.tagName ?? null,
        type: el instanceof HTMLInputElement ? el.type : null,
        value: el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
          ? el.value
          : null,
        text: el?.textContent?.trim() ?? null,
      };
    });

    const textCtlId = expectedMode === 'mix' ? (expectedScript === 'ar' ? 'ctl-text-ar' : 'ctl-text-en') : 'ctl-text';
    if (!isEffectControl) {
      await expect(page.locator('#ctl-font-select')).toHaveValue(expectedFont);
      await expect(page.locator(`#${textCtlId}`)).toHaveValue(expectedText);
    } else {
      // Switch to Edit tab only AFTER asserting mode, script, treatment, text, and active control.
      await page.locator('.rail .panel-tab').first().click();
      await expect(page.locator('#ctl-font-select')).toHaveValue(expectedFont);
      await expect(page.locator(`#${textCtlId}`)).toHaveValue(expectedText);
    }

    // Browser Back: verify settled scroll, selected lesson, and focus restoration.
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`/${lesson.mode}$`));
    await expect(page.locator('.app-shell')).toHaveAttribute('data-selected-lesson', lesson.id);
    await expect.poll(async () => waitForSettledScroll(page), {
      message: `Expected scrollY to settle near beforeY=${beforeY} for ${lesson.id}`,
      timeout: 3000,
    }).toBeGreaterThanOrEqual(Math.max(0, beforeY - 2));
    const afterY = await waitForSettledScroll(page);

    const backActive = await page.evaluate((id) => {
      const el = document.activeElement as HTMLElement | null;
      return {
        id: el?.id || null,
        tagName: el?.tagName ?? null,
        type: el instanceof HTMLInputElement ? el.type : null,
        value: el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
          ? el.value
          : null,
        text: el?.textContent?.trim() ?? null,
        lessonId: el?.closest('[data-lesson]')?.getAttribute('data-lesson') ?? null,
        matchesCard: Boolean(el?.closest(`[data-lesson="${id}"]`)),
      };
    }, lesson.id);

    expect(Math.abs(afterY - beforeY)).toBeLessThanOrEqual(2);
    expect(backActive.matchesCard).toBe(true);

    // In-app return button ("Back to resource" / "العودة إلى المرجع"): verify round-trip as well.
    await tryBtn.click();
    await expect(page).toHaveURL(/\/lab$/);
    await waitForFontsAndProofs(page);
    if ((await page.locator('.rail.is-open').count()) > 0) {
      await page.keyboard.press('Escape');
      await expect(page.locator('.rail.is-open')).toHaveCount(0);
    }
    const backBtn = page.locator('.studio-btn-back');
    await expect(backBtn).toBeVisible();
    await backBtn.click();
    await expect(page).toHaveURL(new RegExp(`/${lesson.mode}$`));
    await expect(page.locator('.app-shell')).toHaveAttribute('data-selected-lesson', lesson.id);
    await expect.poll(async () => waitForSettledScroll(page), {
      message: `Expected in-app Back scrollY to settle near beforeY=${beforeY} for ${lesson.id}`,
      timeout: 3000,
    }).toBeGreaterThanOrEqual(Math.max(0, beforeY - 2));
    const inAppAfterY = await waitForSettledScroll(page);
    expect(Math.abs(inAppAfterY - beforeY)).toBeLessThanOrEqual(2);
    const inAppActive = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return {
        id: el?.id || null,
        tagName: el?.tagName ?? null,
        text: el?.textContent?.trim() ?? null,
        lessonId: el?.closest('[data-lesson]')?.getAttribute('data-lesson') ?? null,
      };
    });

    await testInfo.attach(`round-trip-${lesson.id}.json`, {
      body: JSON.stringify({
        lessonId: lesson.id,
        mode: lesson.mode,
        focusControl: ctlId,
        studioActive,
        beforeY,
        afterY,
        inAppAfterY,
        backActive,
        inAppActive,
        actions: ['try-in-practice-space', 'browser-back', 'in-app-back'],
      }, null, 2),
      contentType: 'application/json',
    });
  });
}

test('visible URL status matches status ledger and reports missing ledger coverage', async ({ page }, testInfo) => {
  const missingFromLedger: Array<{ source: string; url: string }> = [];

  for (const lesson of lessons) {
    if (!LEDGER[lesson.url]) {
      missingFromLedger.push({ source: `lesson:${lesson.id}`, url: lesson.url });
    }
  }
  for (const [key, url] of Object.entries(links)) {
    if (!LEDGER[url]) {
      missingFromLedger.push({ source: `links:${key}`, url });
    }
  }

  for (const mode of ['en', 'ar', 'mix'] as const) {
    await page.goto(`/${mode}`);
    const modeLessons = lessons.filter((l) => l.mode === mode);
    for (const lesson of modeLessons) {
      const card = page.locator(`.lesson-entry[data-lesson="${lesson.id}"]`);
      const entry = LEDGER[lesson.url];
      const checkEl = card.locator('.lesson-check');
      await expect(checkEl).toBeVisible();
      if (entry) {
        await expect(checkEl).toContainText(entry.date);
        if (entry.status !== null) {
          await expect(checkEl).toContainText(`HTTP ${entry.status}`);
        }
      }
      const isUnavailable = !entry || entry.status === null || entry.status >= 400;
      await expect(card.locator('.lesson-unavailable')).toHaveCount(isUnavailable ? 1 : 0);
    }

    const fontItems = page.locator('.lesson-font-item');
    const fontCount = await fontItems.count();
    for (let i = 0; i < fontCount; i++) {
      const item = fontItems.nth(i);
      const href = await item.locator('a').getAttribute('href');
      if (href && !LEDGER[href]) {
        missingFromLedger.push({ source: `font-strip:${mode}`, url: href });
      }
      if (href && LEDGER[href]) {
        await expect(item.locator('.lesson-font-status')).toContainText(LEDGER[href].date);
      }
    }
  }

  await page.goto('/lab');
  await waitForFontsAndProofs(page);
  const sourceLinks = page.locator('.studio-source-item');
  const sourceCount = await sourceLinks.count();
  for (let i = 0; i < sourceCount; i++) {
    const item = sourceLinks.nth(i);
    const href = await item.locator('.studio-source-link').getAttribute('href');
    if (href && LEDGER[href]) {
      await expect(item.locator('.studio-source-status')).toContainText(LEDGER[href].date);
    }
  }

  await testInfo.attach('ledger-coverage.json', {
    body: JSON.stringify({
      lessonCount: lessons.length,
      distinctResourceActions: lessons.length * 2,
      linksCount: Object.keys(links).length,
      ledgerCount: Object.keys(LEDGER).length,
      missingFromLedger,
    }, null, 2),
    contentType: 'application/json',
  });

  expect(missingFromLedger).toEqual([]);
});

test('resource pages keep their distinct scripts and mixed direction examples', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('.lesson-study')).toContainText('WAVE');
  await page.goto('/ar');
  await expect(page.locator('.lesson-contexts')).toContainText('مِلْح');
  await expect(page.locator('.lesson-book')).toHaveAttribute('dir', 'rtl');
  await page.goto('/mix');
  await expect(page.locator('.mix-sign-study')).toContainText('B-12');
  await expect(page.locator('.mix-sign-study bdi[dir="ltr"]').first()).toContainText('B-12');
});
