import { test, expect } from '@playwright/test';

test('a jazz lesson plays a ii–V–I in time with target notes (M4)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await page.getByRole('combobox', { name: 'Lesson' }).selectOption('j10');
  await page.getByRole('button', { name: 'Start' }).click();

  const progression = page.getByRole('region', { name: 'Progression' });
  await expect(progression.getByText(/ii–V–I in/)).toBeVisible();
  await expect(progression.locator('li')).toHaveCount(3);
  await expect(progression.locator('li[aria-current="true"]')).toHaveCount(1, { timeout: 5000 });
  await expect(page.getByRole('region', { name: 'Drill' })).toContainText('Guide tones');
  expect(errors).toEqual([]);
});
