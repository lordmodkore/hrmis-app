import { expect, test } from '@playwright/test';
import {
  API, expectLoginPage, logoutButton, signIn, storedToken,
} from './helpers';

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

test('shows the logout button on every page', async ({ page }) => {
  await signIn(page);
  for (const route of routes) {
    await page.goto(route);
    await expect(logoutButton(page)).toBeInViewport({ ratio: 1 });
  }
});

test('keeps the logout button visible with the sidebar collapsed', async ({ page }) => {
  await signIn(page);

  const wordmark = page.locator('aside').getByText('HRMIS');
  await expect(wordmark).toBeVisible();
  await page.locator('aside > button').click();
  await expect(wordmark).toBeHidden();

  await expect(logoutButton(page)).toBeInViewport({ ratio: 1 });
});

test('logs out for good: token revoked, Back and reload stay on the login page', async ({ page, request }) => {
  await signIn(page, '/#/employees');
  await page.locator('aside').getByRole('link', { name: 'Payroll' }).click();
  await expect(page.locator('h1')).toHaveText('Payroll');

  const token = await storedToken(page);
  const headers = { Authorization: `Bearer ${token}` };
  expect((await request.get(`${API}/me`, { headers })).status()).toBe(200);
  await page.evaluate(() => localStorage.setItem('another-app', 'keep'));

  const revoked = page.waitForResponse(`${API}/logout`);
  await logoutButton(page).click();
  await expectLoginPage(page);
  expect((await revoked).status()).toBe(200);

  expect(await storedToken(page)).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('another-app'))).toBe('keep');
  expect((await request.get(`${API}/me`, { headers })).status()).toBe(401);
  await expect(page.getByRole('alert')).toBeEmpty();

  await page.goBack();
  await expect(page).toHaveURL(/#\/employees$/);
  await expectLoginPage(page);
  await page.reload();
  await expectLoginPage(page);
});

test('answers 401, not a redirect, without an Accept header', async ({ request }) => {
  const response = await request.get(`${API}/me`, { headers: { Accept: '*/*' }, maxRedirects: 0 });
  expect(response.status()).toBe(401);
});

test('signs out on this device and warns when the server is offline', async ({ page, context }) => {
  await signIn(page);
  await context.setOffline(true);
  await logoutButton(page).click();
  await expectLoginPage(page);
  await expect(page.getByRole('alert')).toContainText('could not end your session on the server');
  expect(await storedToken(page)).toBeNull();
});

for (const [status, warns] of [[500, true], [401, false]] as const) {
  test(`signs out on this device when the server answers ${status}`, async ({ page }) => {
    await signIn(page);
    await page.route(`${API}/logout`, route => route.fulfill({
      status, headers: { 'Access-Control-Allow-Origin': '*' }, json: {},
    }));
    const answered = page.waitForResponse(`${API}/logout`);
    await logoutButton(page).click();
    await expectLoginPage(page);
    await answered;
    await expect(page.getByRole('alert')).toHaveText(warns ? /could not end your session/ : '');
    expect(await storedToken(page)).toBeNull();
  });
}

test('signs out other open tabs', async ({ page, context }) => {
  await signIn(page, '/#/employees');
  const other = await context.newPage();
  await other.goto('/#/payroll');
  await expect(other.locator('h1')).toHaveText('Payroll');

  await logoutButton(page).click();
  await expectLoginPage(other);
});
