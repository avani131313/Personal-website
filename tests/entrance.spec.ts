import { expect, test } from '@playwright/test';

const mainRoom = 'Pick a screen, or scroll to move along';

test('you walk to the key card, the doors open, and you reach the main room', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Avani Tiwari' })).toBeVisible();
  await expect(page.getByText('I build machine learning products.')).toBeVisible();
  await page.getByRole('button', { name: 'Enter', exact: true }).click();
  await page.getByRole('button', { name: 'Use key card' }).click();
  await expect(page.getByText(mainRoom)).toBeVisible();
  await expect(page.locator('#cover-projects')).toBeVisible();

  /* It plays once per visit, and can be played again. */
  await page.reload();
  await expect(page.getByText(mainRoom)).toBeVisible();
  await page.getByRole('button', { name: 'Replay entrance' }).click();
  await expect(page.getByRole('button', { name: 'Enter', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the entrance can be skipped with the button or the Escape key', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip entrance' }).click();
  await expect(page.getByText(mainRoom)).toBeVisible();
  await page.getByRole('button', { name: 'Replay entrance' }).click();
  await expect(page.getByRole('button', { name: 'Skip entrance' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByText(mainRoom)).toBeVisible();
});

test('links to a project, and visitors who prefer less motion, never see the entrance', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByText('Pick a project to go inside')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Skip entrance' })).toHaveCount(0);
  await page.evaluate(() => sessionStorage.clear());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByText(mainRoom)).toBeVisible();
});
