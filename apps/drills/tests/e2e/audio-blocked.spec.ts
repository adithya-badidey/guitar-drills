import { test, expect } from '@playwright/test';

test('says so when the browser does not let sound start', async ({ page }) => {
  // Like Firefox refusing autoplay: resume() never settles and audio stays suspended.
  await page.addInitScript(() => {
    Object.defineProperty(BaseAudioContext.prototype, 'state', { get: () => 'suspended' });
    AudioContext.prototype.resume = () => new Promise<void>(() => {});
  });
  await page.goto('./');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('alert')).toContainText("hasn't let sound start", {
    timeout: 3000,
  });
});
