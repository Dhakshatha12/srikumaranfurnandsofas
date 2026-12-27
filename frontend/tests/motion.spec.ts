import { expect, type Page, test } from '@playwright/test';

const PHOTO = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"/>';
test.beforeEach(({ page }) => page.route('https://demo.supabase.co/**', (route) => route.fulfill({ contentType: 'image/svg+xml', body: PHOTO })));

const pages = ['/', '/sofas', '/sofas/corner-sofa', '/sofas/category/l-shaped', '/visualiser', '/materials', '/creations', '/creations/test-creation', '/about', '/contact', '/no-such-page'];

const alreadyOpened = (page: Page) => page.addInitScript(() => sessionStorage.setItem('sk-intro', '1'));

test.describe('the opening', () => {
  test('shows the logo, lifts off by itself, and plays once in a visit', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.intro')).toBeVisible();
    await expect(page.locator('.intro')).toBeHidden({ timeout: 6000 });
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    await page.reload();
    await expect(page.locator('html')).not.toHaveAttribute('data-intro');
    await expect(page.locator('.intro')).toBeHidden();
  });

  test('ends at the first key', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'play');
    await page.keyboard.press('Shift');
    await expect(page.locator('html')).toHaveAttribute('data-intro', 'skip');
    await expect(page.locator('.intro')).toBeHidden();
  });

  test('is left out with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.intro')).toBeHidden();
  });

  test('does not stand in the way where scripts are switched off', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('.intro')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    await context.close();
  });
});

/** What is on the screen, and still held back. The last strip only counts at the end of the page, where nothing can come higher. */
const heldBack = (page: Page) =>
  page.locator('[data-shown="no"]').evaluateAll((all) => {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const edge = window.innerHeight * (atEnd ? 1 : 0.88);
    return all.filter((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return bottom > 0 && top < edge;
    }).map((element) => element.textContent?.trim().slice(0, 40) || element.className);
  });

for (const path of pages) {
  test(`everything on ${path} is there when it is reached`, async ({ page }) => {
    await alreadyOpened(page);
    await page.goto(path);
    await expect(page.locator('[data-shown]').first()).toBeAttached();
    for (let last = -1, now = 0; now > last; ) {
      await expect.poll(() => heldBack(page)).toEqual([]);
      last = now;
      now = await page.evaluate(() => {
        window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'instant' });
        return window.scrollY;
      });
    }
  });
}

test('what a visitor can already see is never hidden', async ({ page }) => {
  await alreadyOpened(page);
  await page.goto('/sofas');
  await expect(page.locator('[data-shown]').first()).toBeAttached();
  const hidden = await page.locator('[data-shown="no"]').evaluateAll((all) => all.filter((element) => element.getBoundingClientRect().top < window.innerHeight * 0.9).length);
  expect(hidden).toBe(0);
});

test('a new page starts at its top, and leaves nothing of the last one behind', async ({ page }) => {
  await alreadyOpened(page);
  await page.goto('/');
  await page.getByRole('contentinfo').getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL('/about');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

for (const path of ['/sofas', '/visualiser']) {
  test(`the chosen tiles on ${path} can be read against their cloth`, async ({ page }) => {
    await alreadyOpened(page);
    await page.goto(path);
    const chosen = page.locator('.cloth:has(:checked)');
    await expect(chosen.first()).toBeVisible();
    for (const tile of await chosen.all()) await expect(tile).toHaveCSS('color', 'rgb(251, 247, 238)');
  });
}
