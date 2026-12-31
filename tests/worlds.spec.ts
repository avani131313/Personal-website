import { expect, test } from '@playwright/test';

const worlds = [
  { path: '/clinicquick', name: 'ClinicQuick', entries: 6 },
  { path: '/raterace', name: 'RateRace', entries: 6 },
  { path: '/counsel', name: 'Counsel', entries: 5 },
  { path: '/parkplus', name: 'Park+', entries: 4 },
];

for (const { path, name, entries } of worlds) {
  test(`${name} opens from its own link, without loading the 3D room`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await expect(page.locator('.log li')).toHaveCount(entries);
    await expect(page.locator('canvas')).toHaveCount(0);
    for (const picture of await page.locator('main img').all()) {
      await expect(picture).toHaveJSProperty('complete', true);
      expect(await picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    }
  });
}

test('you can move along the screens, go inside one, and come back', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(4000);

  await page.mouse.wheel(0, 120);
  await expect(page.getByRole('link', { name: 'Go inside ClinicQuick' })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.getByRole('link', { name: 'Go inside RateRace' }).click();
  await expect(page).toHaveURL(/\/raterace$/);
  await expect(page.getByRole('heading', { level: 1, name: 'RateRace' })).toBeVisible({ timeout: 30_000 });

  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { level: 1, name: 'Avani Tiwari' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'RateRace' })).toBeVisible({ timeout: 30_000 });
  expect(errors).toEqual([]);
});

test('clicking a wall screen goes inside it', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 790 });
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(6000);
  await page.mouse.click(900, 300, { delay: 300 });
  await expect(page.getByRole('heading', { level: 1, name: 'Counsel' })).toBeVisible({ timeout: 30_000 });
});

test('with reduced motion, a project link opens straight away', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Park+' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Park+' })).toBeVisible();
});

test('Home goes straight back to the whole room, from a screen and from a world', async ({ page }) => {
  const home = page.getByRole('link', { name: 'Home', exact: true });
  const wholeRoom = page.getByText('Scroll to move along the screens.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  for (let presses = 0; presses < 4; presses++) await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('link', { name: 'Go inside Park+' })).toBeVisible();
  await home.click();
  await expect(wholeRoom).toBeVisible();

  await page.goto('/counsel');
  await home.click();
  await expect(wholeRoom).toBeVisible();
  await expect(page).toHaveURL(/:4173\/$/);
});

test('Home stays visible on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  for (const path of ['/', '/raterace']) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: 'Home', exact: true })).toBeInViewport();
  }
});
