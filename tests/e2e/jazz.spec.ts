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

test('in J1 the band stops for every fourth bar, then comes back', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('combobox', { name: 'Lesson' }).selectOption('j1');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('region', { name: 'Drill', exact: true })).toContainText(
    'Plays 3 bars, stops for 1',
  );
  const out = page.getByText('Band out: keep time');
  await page.waitForTimeout(3000);
  await expect(out).toBeHidden();
  await expect(out).toBeVisible({ timeout: 10_000 });
  await expect(out).toBeHidden({ timeout: 5000 });
});

test('in J29 the progression says when you are outside, and the scale changes', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByRole('combobox', { name: 'Lesson' }).selectOption('j29');
  await page.getByRole('button', { name: 'Start' }).click();
  const now = page.getByRole('region', { name: 'Progression' }).locator('li[aria-current="true"]');
  await expect(now).toContainText('Home', { timeout: 5000 });
  const scale = () => now.locator('.scale').textContent();
  const home = await scale();
  await expect(now).toContainText('Outside', { timeout: 15_000 });
  expect(await scale()).not.toBe(home);
  await expect(now).toContainText('Home', { timeout: 10_000 });
});

test('a panel shown mid-drill starts up to date', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('combobox', { name: 'Lesson' }).selectOption('j12');
  await page.getByRole('group', { name: 'Layout' }).getByRole('button', { name: 'Stage' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await page.waitForTimeout(500);
  await page
    .getByRole('group', { name: 'Layout' })
    .getByRole('button', { name: 'Expanded' })
    .click();
  const progression = page.getByRole('region', { name: 'Progression' });
  await expect(progression.locator('li')).toHaveCount(3);
  await expect(progression).not.toContainText('No chords');
});
