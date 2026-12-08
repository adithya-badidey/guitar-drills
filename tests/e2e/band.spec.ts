import { test, expect } from '@playwright/test';

test('the backing band plays a progression, and the display follows it (M3)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  const harmony = page.getByRole('region', { name: 'Harmony' });
  await harmony.getByRole('button', { name: 'Backing pool' }).click();
  await harmony.getByRole('checkbox', { name: 'chords', exact: true }).check();
  await harmony.getByRole('combobox', { name: 'Backing' }).selectOption({ label: 'chords' });
  await page.getByRole('button', { name: 'Start' }).click();

  const progression = page.getByRole('region', { name: 'Progression' });
  await expect(progression.locator('li[aria-current="true"]')).toHaveCount(1, { timeout: 5000 });
  expect(errors).toEqual([]);
});
