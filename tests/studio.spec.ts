import { expect, test } from '@playwright/test';

test('studio comparison, treatment controls, history, seal and local exports work', async ({ page }) => {
  await page.goto('/lab');
  const proofB = page.locator('#proof-b');
  await expect(proofB.locator('svg[data-ready="true"]')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Treatments' }).click();
  for (const fx of ['straight', 'diagonal', 'vertical', 'arc', 'seal', 'wave', 'ribbon', 'perspective', 'cylinder', 'extrusion', 'overlap', 'motion']) {
    const item = page.locator(`[data-fx="${fx}"]`);
    await item.click();
    await expect(item).toHaveAttribute('aria-pressed', 'true');
    await expect(proofB.locator('svg[data-ready="true"]')).toBeVisible();
  }

  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  const text = page.locator('#ctl-text');
  await text.fill('WAVE altered');
  await expect(proofB.locator('svg')).toHaveAttribute('aria-label', /WAVE altered/);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(text).not.toHaveValue('WAVE altered');
  await page.getByRole('button', { name: 'Pin as A' }).click();
  await expect(page.locator('#proof-a')).toContainText('WAVE');
  await page.getByRole('button', { name: 'Mark first failure' }).click();
  await expect(page.getByRole('status')).toContainText('First failure');

  const radius = page.locator('#ctl-radius input[type="number"]').first();
  if (await radius.count()) {
    await radius.fill('75');
    await radius.press('Enter');
  }
  await page.getByRole('button', { name: 'Save & Export' }).click();
  await page.getByPlaceholder(/Version name/).fill('qualification run');
  await page.getByRole('button', { name: 'Save version' }).click();
  await expect(page.getByRole('status')).toContainText('Saved');
  await expect(page.getByRole('button', { name: 'Reopen' })).toBeVisible();
  for (const label of ['Export PNG sheet', 'Export TXT transcript', 'Export JSON project']) {
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: label }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.(png|txt|json)$/);
  }
});

test('five glyph trays expose applied studies and shaping readout', async ({ page }) => {
  await page.goto('/lab');
  const inspector = page.getByRole('region', { name: 'Glyph & Symbol Inspector' });
  await expect(inspector).toBeVisible();
  for (const tray of ['context', 'ligatures', 'punctuation', 'numbers', 'symbols']) {
    const tab = inspector.locator(`[data-tray="${tray}"]`);
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(inspector.locator('.inspect-tray-panel')).toBeVisible();
    await expect(inspector.locator('.inspect-applied')).toBeVisible();
  }
  await expect(inspector.getByRole('region', { name: 'Shaping readout' })).toBeVisible();
});
