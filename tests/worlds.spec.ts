import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const worlds = [
  { path: '/clinicquick', name: 'ClinicQuick', entries: 5 },
  { path: '/raterace', name: 'RateRace', entries: 5 },
  { path: '/counsel', name: 'Counsel', entries: 4 },
  { path: '/parkplus', name: 'Park+', entries: 4 },
];

for (const { path, name, entries } of worlds) {
  test(`${name} opens from its own link, and its log slides open and closes`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await expect(page.locator('canvas')).toBeVisible();
    expect(existsSync(`public/live${path}.mp4`)).toBe(true);

    await page.getByRole('button', { name: 'Engineering log' }).click();
    await expect(page.getByRole('dialog', { name: 'Engineering log' })).toBeVisible();
    await expect(page.locator('.log-panel details')).toHaveCount(entries);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Engineering log' })).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

for (const [path, words] of [['/about', 'product side of AI'], ['/experience', 'Machine Learning Intern'], ['/skills', 'FastAPI'], ['/certifications', 'Financial Markets']]) {
  test(`${path} opens quickly, without loading the 3D room`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByText(words).first()).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
  });
}
