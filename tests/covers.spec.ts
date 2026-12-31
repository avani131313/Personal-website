import { expect, test } from '@playwright/test';

/* Most tests start in the main room. The entrance has its own tests. */
test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('portfolio-entered', 'yes')); });

test('projected HTML covers are readable, palettes persist, and clicking enters the screen', async ({ page }) => {
  await page.setViewportSize({width:1400,height:790});
  await page.addInitScript(() => {
    new MutationObserver(() => {
      if (document.querySelector('.portal-flight')) document.documentElement.dataset.portalSeen = 'yes';
    }).observe(document,{childList:true,subtree:true});
  });
  const errors: string[] = [];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  const cover = page.locator('#cover-skills');
  await expect(cover).toBeVisible();
  await expect(cover.locator('.cover-title')).toHaveText('Skills');
  await expect(cover.locator('.cover-detail')).toHaveText('Computer vision, AI products, full stack');
  await expect(page.locator('html')).toHaveAttribute('data-palette','solar');
  await page.getByRole('button',{name:'Aurora',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-palette','aurora');
  await page.getByRole('button',{name:'Glacier',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-palette','glacier');
  // The cover is non-interactive HTML aligned with a physical, clickable mesh.
  const bounds=await cover.boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.click(bounds!.x+bounds!.width/2,bounds!.y+bounds!.height/2);
  await expect(page.getByRole('heading',{level:1,name:'Skills'})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-portal-seen','yes');
  await expect(page.locator('.portal-flight')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-palette','glacier');
  expect(errors).toEqual([]);
});
