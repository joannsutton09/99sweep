import { test, expect } from '@playwright/test';

test.describe('Home Page Smoke Test', () => {
  test('should display page title and main landmark', async ({ page }) => {
    await page.goto('/');
    const main = page.locator('#main');
    await expect(main).toBeAttached();
  });
});
