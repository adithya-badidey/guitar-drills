import { test, expect } from '@playwright/test';

test('guitar lessons deal strings and frets, pins hold, and settings survive a reload (M2)', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await page.getByRole('combobox', { name: 'Lesson' }).selectOption('ag-1.5');

  const fretboard = page.getByRole('img', { name: /on the fretboard/ });
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(fretboard).toBeVisible();
  const guitar = page.getByRole('region', { name: 'Guitar' });
  await expect(guitar.getByRole('combobox', { name: 'Frets' })).toHaveValue(/\d+/);

  // Pin the key, deal a few drills: the key stays.
  const harmony = page.getByRole('region', { name: 'Harmony' });
  const key = harmony.getByRole('combobox', { name: 'Key' });
  const before = await key.inputValue();
  await harmony.getByRole('button', { name: 'Pin Key' }).click();
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('button', { name: 'Next drill' }).click();
    await page.getByRole('button', { name: 'Resume' }).click();
  }
  await expect(key).toHaveValue(before);

  await page.waitForTimeout(800);
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Lesson' })).toHaveValue('ag-1.5');
  await expect(
    page.getByRole('region', { name: 'Harmony' }).getByRole('button', { name: 'Unpin Key' }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
