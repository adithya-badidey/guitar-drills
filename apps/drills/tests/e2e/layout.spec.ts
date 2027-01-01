import { test, expect } from '@playwright/test';

test('three layouts, each arranged and remembered (M5)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  const layout = page.getByRole('group', { name: 'Layout' });

  await layout.getByRole('button', { name: 'Stage' }).click();
  await expect(page.getByRole('region', { name: 'Transport' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Lesson' })).toHaveCount(0);

  // Arrange by keyboard: move the timer before the drill, and hide the fretboard.
  await page.getByRole('button', { name: 'Arrange' }).click();
  await page.getByRole('button', { name: 'Move Timer earlier' }).click();
  await page.getByRole('button', { name: 'Hide Fretboard' }).click();
  await page.getByRole('button', { name: 'Done arranging' }).click();
  const titles = page.locator('.modules > section h2');
  await expect(titles.first()).toHaveText('Timer');
  await expect(page.getByRole('region', { name: 'Fretboard' })).toHaveCount(0);

  // Expanded keeps its own arrangement.
  await layout.getByRole('button', { name: 'Expanded' }).click();
  await expect(page.getByRole('region', { name: 'Lesson' })).toBeVisible();
  await expect(titles.first()).toHaveText('Drill');

  // Theme and size are remembered too.
  await page.getByText('Display').click();
  await page.getByRole('combobox', { name: 'Theme' }).selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await layout.getByRole('button', { name: 'Stage' }).click();
  await page.waitForTimeout(800);
  await page.reload();
  await expect(
    page.getByRole('group', { name: 'Layout' }).getByRole('button', { name: 'Stage' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(titles.first()).toHaveText('Timer');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(errors).toEqual([]);
});

test('panels can be dragged into place (FR-19)', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Arrange' }).click();
  const titles = page.locator('.modules > section h2');
  await expect(titles.first()).toHaveText('Drill');
  await page
    .getByRole('region', { name: 'Timer' })
    .dragTo(page.getByRole('region', { name: 'Drill' }));
  await expect(titles.first()).toHaveText('Timer');
});
