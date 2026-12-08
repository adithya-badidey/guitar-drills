import { test, expect } from '@playwright/test';

test('each module remembers its volume and mute', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('slider', { name: 'Drums volume' }).fill('0.3');
  await page.getByRole('button', { name: 'Mute Click' }).click();
  await page.waitForTimeout(800);
  await page.reload();
  await expect(page.getByRole('slider', { name: 'Drums volume' })).toHaveValue('0.3');
  await expect(page.getByRole('button', { name: 'Mute Click' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('slider', { name: 'Chords volume' })).toHaveValue('0.8');
});
