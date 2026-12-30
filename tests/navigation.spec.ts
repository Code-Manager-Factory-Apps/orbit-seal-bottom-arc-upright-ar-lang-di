import { expect, test } from '@playwright/test';
import { lessons } from '../features/lessons/data';

test('all four routes load directly, refresh, and keep page identity', async ({ page }) => {
  for (const [path, title] of [
    ['/en', 'English Resources'],
    ['/ar', 'مراجع الحروف العربية'],
    ['/mix', 'English + العربية'],
    ['/lab', 'Practice Space'],
  ]) {
    await page.goto(path);
    await expect(page.locator('.nav a[aria-current="page"]')).toHaveAttribute('href', path);
    await expect(page.locator('#page')).toBeVisible();
    await expect(page.locator('#page')).toContainText(title);
    await page.reload();
    await expect(page.locator('.nav a[aria-current="page"]')).toHaveAttribute('href', path);
  }
});

test('root redirects to lab and browser back/forward follows real routes', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/lab$/);
  await page.getByRole('link', { name: /English Resources/ }).click();
  await expect(page).toHaveURL(/\/en$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/lab$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/en$/);
});

test('each of the 24 lesson actions uses its real destination and correct preset', async ({ page, context }) => {
  for (const mode of ['en', 'ar', 'mix'] as const) {
    await page.goto(`/${mode}`);
    const modeLessons = lessons.filter((lesson) => lesson.mode === mode);
    for (const lesson of modeLessons) {
      const card = page.locator(`[data-lesson="${lesson.id}"]`);
      const source = card.getByRole('link', { name: /Open source|افتحي المرجع/ });
      await expect(source).toHaveAttribute('href', lesson.url);
      await expect(source).toHaveAttribute('target', '_blank');
      const popupPromise = context.waitForEvent('page');
      await source.click();
      const popup = await popupPromise;
      await expect(popup).toHaveURL(lesson.url);
      await popup.close();

      await card.getByRole('button', { name: /Try in Practice Space|جرّبي في مساحة التدريب/ }).click();
      await expect(page).toHaveURL(/\/lab$/);
      await expect(page.locator('.studio')).toBeVisible();
      await expect(page.locator('.app-shell')).toHaveAttribute('data-selected-lesson', lesson.id);
      await expect(page.locator('#ctl-text, #ctl-text-en, #ctl-text-ar').first()).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`/${mode}$`));
      await expect(page.locator(`[data-lesson="${lesson.id}"]`)).toBeVisible();
    }
  }
});

test('resource pages keep their distinct scripts and mixed direction examples', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('.lesson-study')).toContainText('WAVE');
  await page.goto('/ar');
  await expect(page.locator('.lesson-contexts')).toContainText('مِلْح');
  await expect(page.locator('.lesson-book')).toHaveAttribute('dir', 'rtl');
  await page.goto('/mix');
  await expect(page.locator('.mix-sign-study')).toContainText('B-12');
  await expect(page.locator('.mix-sign-study bdi[dir="ltr"]')).toContainText('B-12');
});
