import { expect, test } from '@playwright/test';

test('Arabic shaping context, mixed direction controls, keyboard and reduced motion', async ({ page }) => {
  await page.goto('/lab');
  await page.getByRole('button', { name: 'العربية', exact: true }).click();
  await expect(page.locator('#page')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('#page')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('.proof-card svg[data-ready="true"]')).toHaveCount(2, { timeout: 15_000 });
  await page.getByRole('button', { name: 'المعالجات' }).click();
  await page.locator('[data-fx="arc"]').click();
  await expect(page.locator('#proof-b svg')).toHaveAttribute('data-ready', 'true');

  await page.getByRole('button', { name: /ثنائي اللغة|Mixed/ }).click();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(page.locator('#ctl-text-en')).toBeVisible();
  await expect(page.locator('#ctl-text-ar')).toBeVisible();
  const inline = page.locator('#ctl-inline-input');
  if (await inline.count()) {
    await inline.fill('Where is gate (B-12)? أين البوابة (B-12)؟');
    await expect(page.locator('.inline-bidi-preview')).toContainText('B-12');
  }

  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Treatments' }).click().catch(() => undefined);
  const motion = page.locator('[data-fx="motion"]');
  if (await motion.count()) {
    await motion.click();
    await expect(page.getByText(/Reduced motion is enabled/)).toBeVisible();
  }
});

test('mobile drawer opens, closes with Escape, and returns focus', async ({ page }) => {
  await page.goto('/lab');
  const open = page.getByRole('button', { name: /Controls|أدوات التحرير/ });
  await open.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', await page.locator('body').evaluate((el) => el.clientWidth));
});
