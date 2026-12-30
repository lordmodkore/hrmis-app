import { expect, test, type Page } from '@playwright/test';

const routes = [
  '/#/',
  '/#/employees',
  '/#/attendance',
  '/#/leave',
  '/#/payroll',
  '/#/performance',
  '/#/documents',
  '/#/settings',
  '/#/audit-logs',
];

const logoutButton = (page: Page) =>
  page.locator('header').getByRole('button', { name: 'Log out' });

for (const route of routes) {
  test(`shows the logout button on ${route}`, async ({ page }) => {
    await page.goto(route);

    await expect(logoutButton(page)).toBeVisible();
    await expect(logoutButton(page)).toBeInViewport({ ratio: 1 });
  });
}

test('keeps the logout button visible with the sidebar collapsed', async ({ page }) => {
  await page.goto('/#/');

  const wordmark = page.locator('aside').getByText('HRMIS');
  await expect(wordmark).toBeVisible();
  await page.locator('aside > button').click();
  await expect(wordmark).toBeHidden();

  await expect(logoutButton(page)).toBeVisible();
  await expect(logoutButton(page)).toBeInViewport({ ratio: 1 });
});

test('clears storage and returns to the dashboard on logout', async ({ page }) => {
  await page.goto('/#/employees');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Employees');

  await page.evaluate(() => {
    localStorage.setItem('logout-test', 'local');
    sessionStorage.setItem('logout-test', 'session');
  });

  await logoutButton(page).click();

  await expect(page).toHaveURL(/\/#\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard');

  const stored = await page.evaluate(() => ({
    local: localStorage.getItem('logout-test'),
    session: sessionStorage.getItem('logout-test'),
  }));
  expect(stored).toEqual({ local: null, session: null });
});
