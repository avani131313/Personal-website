import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const mainRoom = 'Pick a screen, or scroll to move along';

test('you walk to the key card with the keys, the doors open, and you reach the main room', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByText('Walk to the key card')).toBeVisible();
  await expect(page.locator('.room canvas')).toBeVisible();

  /* Enter does nothing until you are at the card. */
  await page.keyboard.press('Enter');
  await expect(page.getByText('Walk to the key card')).toBeVisible();

  await page.keyboard.down('w');
  await expect(page.getByText('Click the key card, or press Enter')).toBeVisible({ timeout: 90_000 });
  /* If you keep holding W, you stay in front of the card. */
  await page.waitForTimeout(3000);
  await expect(page.getByText('Click the key card, or press Enter')).toBeVisible();
  await page.keyboard.up('w');

  /* You can walk away again, and the arrow keys work too. */
  await page.keyboard.down('ArrowDown');
  await expect(page.getByText('Walk to the key card')).toBeVisible({ timeout: 90_000 });
  await page.keyboard.up('ArrowDown');
  await page.keyboard.down('ArrowUp');
  await expect(page.getByText('Click the key card, or press Enter')).toBeVisible({ timeout: 90_000 });
  await page.keyboard.up('ArrowUp');

  await page.keyboard.press('Enter');
  await expect(page.getByText(mainRoom)).toBeVisible();
  await expect(page.locator('#cover-projects')).toBeVisible();

  /* It plays once per visit, and can be played again. */
  await page.reload();
  await expect(page.getByText(mainRoom)).toBeVisible();
  await page.getByRole('button', { name: 'Replay entrance' }).click();
  await expect(page.getByText('Walk to the key card')).toBeVisible();
  expect(errors).toEqual([]);
});

test('holding the arrow on the screen walks forward, for phones', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto('/');
  const forward = page.getByRole('button', { name: 'Walk forward' });
  await expect(page.locator('.room canvas')).toBeVisible();
  await forward.hover();
  await page.mouse.down();
  await expect(page.getByText('Tap the key card')).toBeVisible({ timeout: 90_000 });
  await page.mouse.up();
  await context.close();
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

/* A Mac can't tell roomSettings.ts and RoomSettings.tsx apart, and shows a white page. */
test('no two code files have names that differ only in capital letters', () => {
  const names = readdirSync('src', { recursive: true }).map(String).filter((name) => /\.tsx?$/.test(name)).map((name) => name.replace(/\.tsx?$/, '').toLowerCase());
  expect(names.length).toBe(new Set(names).size);
});
