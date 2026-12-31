import { expect, test } from '@playwright/test';

test('the name shows and the 3D room starts without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Avani Tiwari' })).toBeVisible();
  await expect(page.getByText('I build machine learning products.')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(3000);
  expect(errors).toEqual([]);
});
