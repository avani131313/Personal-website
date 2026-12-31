import { expect, test } from '@playwright/test';

test('quick view is complete and does not load a 3D canvas', async ({ page }) => {
  await page.goto('/quick');
  await expect(page.getByRole('heading', { name: /I build machine learning products/ })).toBeVisible();
  await expect(page.locator('.quick-project')).toHaveCount(4);
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'View résumé' })).toHaveAttribute('href', /Avani-Tiwari-Resume.pdf/);
  expect((await page.request.get('/Avani-Tiwari-Resume.pdf')).ok()).toBeTruthy();
  await page.locator('.quick-project summary').first().click();
  await expect(page.locator('.quick-project details').first()).toHaveAttribute('open', '');
});

test('without 3D support, the front page shows the quick view and worlds show the recording', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = (() => null) as never; });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /I build machine learning products/ })).toBeVisible();
  await expect(page.locator('.quick-project')).toHaveCount(4);
  await page.goto('/counsel');
  await expect(page.locator('.world-fallback-clip')).toBeVisible();
});

test('pressing a skill shows the projects that use it', async ({ page }) => {
  await page.goto('/skills');
  await page.getByRole('button', { name: 'Rust', exact: true }).click();
  await expect(page.locator('.skill-answer')).toContainText('RateRace');
  await page.locator('.skill-answer a').click();
  await expect(page.getByRole('heading', { level: 1, name: 'RateRace' })).toBeVisible();
});

test('mobile quick view fits and project world uses a recorded clip', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/quick');
  await expect(page.getByRole('heading', { name: /I build machine learning products/ })).toBeVisible();
  expect(await page.locator('.quick-view').evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy();
  await page.goto('/clinicquick');
  await expect(page.locator('.world-mobile-clip')).toBeVisible();
  await expect(page.locator('.world-note')).toContainText('All patient data is synthetic');
});
