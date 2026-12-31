import { expect, test } from '@playwright/test';

/* Most tests start in the main room. The entrance has its own tests. */
test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('portfolio-entered', 'yes')); });

test('the name shows and the 3D room starts without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Avani Tiwari' })).toBeVisible();
  await expect(page.getByText('I build machine learning products.')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForTimeout(3000);
  expect(errors).toEqual([]);
});

test('the LinkedIn key opens LinkedIn', async ({ page, context }) => {
  await page.setViewportSize({ width: 1400, height: 790 });
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForTimeout(8000);
  await context.route('**linkedin.com/**', (route) => route.fulfill({ body: 'LinkedIn' }));

  const newTab = context.waitForEvent('page');
  await page.mouse.click(507, 582, { delay: 300 });
  await expect(await newTab).toHaveURL(/linkedin\.com\/in\/avani-tiwari-uw/);
});

test('scrolling moves along the screens, and Projects leads to the project screens', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await page.mouse.wheel(0, 120);
  await expect(page.getByRole('link', { name: 'Open About me' })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.getByRole('link', { name: 'Open Projects' }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();

  await page.keyboard.press('ArrowRight');
  await page.getByRole('link', { name: 'Open ClinicQuick' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'ClinicQuick' })).toBeVisible();

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
});

test('clicking a wall screen goes inside it', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 790 });
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForTimeout(8000);
  await page.mouse.click(950, 330, { delay: 300 });
  await expect(page.getByRole('heading', { level: 1, name: 'Skills' })).toBeVisible();
});

test('Home goes straight back to the main room from everywhere', async ({ page }) => {
  const home = page.getByRole('link', { name: 'Home', exact: true });
  const mainRoom = page.getByText('Pick a screen, or scroll to move along');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/projects', '/counsel', '/skills']) {
    await page.goto(path);
    await home.click();
    await expect(mainRoom).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Avani Tiwari' })).toBeVisible();
  }
});

test('on a phone, Home and the menu work', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/raterace');
  await expect(page.getByRole('link', { name: 'Home', exact: true })).toBeInViewport();
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('link', { name: 'Certifications' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Certifications' })).toBeVisible();
});
