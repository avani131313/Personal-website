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

test('the LinkedIn key opens LinkedIn', async ({ page, context }) => {
  await page.setViewportSize({ width: 1400, height: 790 });
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(5000);
  await context.route('**linkedin.com/**', (route) => route.fulfill({ body: 'LinkedIn' }));

  const newTab = context.waitForEvent('page');
  await page.mouse.click(515, 516, { delay: 300 });
  await expect(await newTab).toHaveURL(/linkedin\.com\/in\/avani-tiwari-uw/);
});
