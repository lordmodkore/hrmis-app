import { expect, test, type Page } from '@playwright/test';
import { expectLoginPage, logoutButton, routes, signIn, storedToken } from './helpers';

const PHONE = { width: 390, height: 844 };

const menuButton = (page: Page) => page.getByRole('button', { name: 'Open menu' });
const drawer = (page: Page) => page.getByRole('dialog', { name: 'Main menu' });

async function expectShellFits(page: Page) {
  await expect(logoutButton(page)).toBeInViewport({ ratio: 1 });
  const { overflow, titleCut } = await page.evaluate(() => {
    const title = document.querySelector('h1')!;
    const range = document.createRange();
    range.selectNodeContents(title);
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      titleCut:
        title.scrollWidth > title.clientWidth || range.getBoundingClientRect().height > 40,
    };
  });
  expect(overflow, 'page scrolls sideways').toBe(0);
  expect(titleCut, 'title is cut off or wraps').toBe(false);
}

for (const width of [320, 390, 767, 768, 1024, 1440]) {
  test(`Log out is in view on every page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await signIn(page);
    for (const route of routes) {
      await test.step(route, async () => {
        await page.goto(route);
        await expectShellFits(page);
      });
    }
  });
}

test('the top bar fits at 768px with the sidebar collapsed', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await signIn(page, '/#/leave');
  await page.locator('aside > button').click();
  await expect(page.locator('aside')).toHaveCSS('width', '80px');
  await expectShellFits(page);
});

test.describe('on a phone', () => {
  test.use({ viewport: PHONE, hasTouch: true });

  test('logs out from a 44px button', async ({ page }) => {
    await signIn(page, '/#/leave');
    const box = (await logoutButton(page).boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);

    await logoutButton(page).tap();
    await expectLoginPage(page);
    expect(await storedToken(page)).toBeNull();
  });

  test('opens the menu, moves focus in, and closes on navigation', async ({ page }) => {
    await signIn(page);
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');

    await menuButton(page).tap();
    await expect(drawer(page)).toBeInViewport({ ratio: 1 });
    await expect(drawer(page).getByRole('button', { name: 'Close menu' })).toBeFocused();
    await expect(page.locator('header button').first()).toHaveAttribute('aria-expanded', 'true');

    await drawer(page).getByRole('link', { name: 'Payroll' }).tap();
    await expect(page.locator('h1')).toHaveText('Payroll');
    await expect(page.locator('aside')).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('closes the menu with Escape, the backdrop, the close button and Back', async ({ page }) => {
    await signIn(page);
    await page.goto('/#/employees');

    const closers = [
      () => page.keyboard.press('Escape'),
      () => page.touchscreen.tap(PHONE.width - 10, PHONE.height / 2),
      () => page.getByRole('button', { name: 'Close menu' }).tap(),
      () => page.goBack(),
    ];
    for (const close of closers) {
      await menuButton(page).tap();
      await expect(drawer(page)).toBeInViewport({ ratio: 1 });
      await close();
      await expect(page.locator('aside')).toBeHidden();
      await expect(menuButton(page)).toBeFocused();
    }
    await expect(page.locator('h1')).toHaveText('Dashboard');
  });

  test('keeps Tab out of the closed menu, and inside the open one', async ({ page }) => {
    await signIn(page);
    const focusIsInMenu = () =>
      page.evaluate(() => document.activeElement!.closest('aside') !== null);
    const focusIsInPage = () =>
      page.evaluate(() => document.activeElement!.closest('header, main') !== null);

    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await focusIsInMenu()).toBe(false);
    }
    await menuButton(page).press('Enter');
    await expect(drawer(page)).toBeVisible();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await focusIsInPage()).toBe(false);
    }
  });

  test('widening the window with the menu open gives the page back', async ({ page }) => {
    await signIn(page);
    await menuButton(page).tap();
    await expect(drawer(page)).toBeVisible();

    await page.setViewportSize({ width: 1024, height: 844 });
    await expect(drawer(page)).toHaveCount(0);
    await expect(page.locator('aside')).toBeVisible();
    await logoutButton(page).click();
    await expectLoginPage(page);
  });

  test('shows the menu without sliding when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await signIn(page);
    await expect(page.locator('aside')).toHaveCSS('transition-duration', '0s');
  });
});
