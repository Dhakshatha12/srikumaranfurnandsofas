import { expect, test } from '@playwright/test';

const pages = ['/', '/about', '/contact', '/sofas', '/materials', '/creations'];

test.describe('every page', () => {
  for (const path of pages) {
    test(`${path} has one heading, no forbidden claims and no errors`, async ({ page }) => {
      const problems: string[] = [];
      page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
      page.on('pageerror', (error) => problems.push(error.message));

      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByText('Sample content.')).toBeVisible();
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);

      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(/showroom|manufacturing process|1999|2000|2018/i);
      expect(problems).toEqual([]);
    });

    for (const width of [320, 375, 768, 1280, 1536]) {
      test(`${path} does not scroll sideways at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  }
});

test('an unknown address explains itself', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'We could not find that page' })).toBeVisible();
});

test('no WhatsApp link exists until there is a confirmed number', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a[href*="wa.me"]')).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('link', { name: 'Contact us' }).last()).toHaveAttribute('href', '/contact');
});

test('empty testimonials leave no trace', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('What customers told us')).toHaveCount(0);
});

test('choosing a fabric changes the band and its description', async ({ page }) => {
  await page.goto('/');
  const band = page.getByRole('region', { name: 'Then choose how it feels' });
  await expect(band.getByAltText('Folds of teal velvet')).toBeVisible();

  await band.getByText('Leather', { exact: true }).click();
  await expect(band.getByText('Smooth and firm, and softer with use.')).toBeVisible();
  await expect(band.getByRole('img', { name: 'Folds of tan leather' })).toBeVisible();
  await expect(band.getByRole('img', { name: 'Folds of teal velvet' })).toHaveCount(0);
});

test('fabrics can be chosen with the arrow keys', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Velvet' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: 'Linen' })).toBeChecked();
});

test('the mobile menu works by keyboard and closes after choosing a page', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/');
  const open = page.getByRole('button', { name: 'Menu' });
  const menu = page.getByRole('dialog', { name: 'Menu' });

  await open.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();

  await open.click();
  await menu.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL('/about');
  await expect(menu).toBeHidden();
});

test('with reduced motion the page is complete and still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
});
