import { test, expect } from '@playwright/test';

test('start, a drill runs to the beat, pause and resume (M1)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await page.getByRole('combobox', { name: 'Lesson' }).selectOption('ag-1.1a');
  await page.getByRole('button', { name: 'Start' }).click();

  const drill = page.getByRole('region', { name: 'Drill' });
  await expect(drill.getByRole('heading', { level: 3 })).toHaveText(/^[A-G][♭♯]? \w+/);
  await expect(page.getByRole('img', { name: /Beat \d, bar \d+/ })).toBeVisible({ timeout: 5000 });

  const timer = page.getByRole('region', { name: 'Timer' });
  const first = await timer.locator('.time').textContent();
  await page.waitForTimeout(1500);
  expect(await timer.locator('.time').textContent()).not.toBe(first);

  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
  await page.getByRole('button', { name: 'Next drill' }).click();
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  expect(errors).toEqual([]);
});
