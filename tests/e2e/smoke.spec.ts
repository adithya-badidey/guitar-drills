import { test, expect } from '@playwright/test';

test('the app loads with no outside requests (QR-11)', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://localhost:4173/')) outside.push(r.url());
  });
  await page.goto('./');
  await expect(page).toHaveTitle('Guitar Drills');
  await expect(page.getByRole('heading', { name: 'Guitar Drills' })).toBeVisible();
  expect(outside).toEqual([]);
});
