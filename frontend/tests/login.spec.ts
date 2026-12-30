import { expect, test } from '@playwright/test';
import {
  ADMIN, API, HR, TOKEN_KEY, emailField, expectLoginPage, fillLogin, logoutButton,
  passwordField, signIn, signInButton, storedToken,
} from './helpers';

const heading = 'h1';

for (const route of ['/#/', '/#/employees', '/#/audit-logs', '/#/no-such-page']) {
  test(`shows the login page on ${route} when signed out`, async ({ page }) => {
    await page.goto(route);
    await expectLoginPage(page);
  });
}

test('returns to the requested page after signing in, and stays after a reload', async ({ page }) => {
  await signIn(page, '/#/payroll');
  await expect(page).toHaveURL(/#\/payroll$/);
  await expect(page.locator(heading)).toHaveText('Payroll');

  await page.reload();
  await expect(page.locator(heading)).toHaveText('Payroll');
});

test('goes to the dashboard after signing in on an unknown page', async ({ page }) => {
  await signIn(page, '/#/no-such-page');
  await expect(page.locator(heading)).toHaveText('Dashboard');
});

test("shows the signed-in user's initials", async ({ page }) => {
  await signIn(page, '/#/', HR);
  await expect(page.getByRole('img', { name: 'Juan Dela Cruz' })).toHaveText('JC');
});

test('signs in with the keyboard only', async ({ page }) => {
  await page.goto('/#/leave');
  await expect(emailField(page)).toBeFocused();
  await page.keyboard.type(ADMIN.email);
  await page.keyboard.press('Tab');
  await expect(passwordField(page)).toBeFocused();
  await page.keyboard.type(ADMIN.password);
  await page.keyboard.press('Enter');
  await expect(page.locator(heading)).toHaveText('Leave Management');
});

test('rejects a wrong password and keeps the email', async ({ page }) => {
  await page.goto('/#/');
  await fillLogin(page, { ...HR, password: 'not-the-password' });
  await signInButton(page).click();

  await expect(page.getByRole('alert')).toHaveText('The provided credentials are incorrect.');
  await expect(emailField(page)).toHaveValue(HR.email);
  await expect(passwordField(page)).toHaveValue('');
  await expect(passwordField(page)).toBeFocused();
  expect(await storedToken(page)).toBeNull();
});

test('asks for missing and malformed fields before calling the server', async ({ page }) => {
  let calls = 0;
  page.on('request', request => { if (request.url().startsWith(API)) calls += 1; });
  await page.goto('/#/');

  await signInButton(page).click();
  await expect(page.getByText('Enter your email address.')).toBeVisible();
  await expect(page.getByText('Enter your password.')).toBeVisible();
  await expect(emailField(page)).toBeFocused();

  await emailField(page).fill('maria');
  await signInButton(page).click();
  await expect(emailField(page)).toHaveAccessibleDescription(/full email address/);
  expect(calls).toBe(0);
});

test('blocks a sixth attempt after five failures', async ({ page }) => {
  await page.goto('/#/');
  await emailField(page).fill(`locked-${Date.now()}@example.com`);
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    await passwordField(page).fill('wrong');
    const answer = page.waitForResponse(`${API}/login`);
    await signInButton(page).click();
    expect((await answer).status()).toBe(attempt <= 5 ? 422 : 429);
    await expect(signInButton(page)).toBeEnabled();
  }
  await expect(page.getByRole('alert')).toContainText('Too many sign-in attempts');
});

test('disables the form while signing in and sends one request', async ({ page }) => {
  let calls = 0;
  let release = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route(`${API}/login`, async route => {
    calls += 1;
    await held;
    await route.continue();
  });

  await page.goto('/#/');
  await fillLogin(page);
  await signInButton(page).click();
  await expect(page.getByRole('button', { name: 'Signing in…' })).toBeDisabled();
  await passwordField(page).press('Enter');
  release();
  await expect(logoutButton(page)).toBeVisible();
  expect(calls).toBe(1);
});

test('explains that the server is unreachable and keeps what was typed', async ({ page, context }) => {
  await page.goto('/#/');
  await fillLogin(page);
  await context.setOffline(true);
  await signInButton(page).click();
  await expect(page.getByRole('alert')).toContainText('could not reach the server');
  await expect(emailField(page)).toHaveValue(ADMIN.email);

  await context.setOffline(false);
  await signInButton(page).click();
  await expect(logoutButton(page)).toBeVisible();
});

test('sends a rejected token to the login page', async ({ page }) => {
  await page.goto('/#/employees');
  await page.evaluate(key => localStorage.setItem(key, '999999|invalid'), TOKEN_KEY);
  await page.reload();
  await expectLoginPage(page);
  await expect(page.getByRole('alert')).toContainText('session has ended');
  expect(await storedToken(page)).toBeNull();
});

for (const failure of ['network failure', 'server error']) {
  test(`offers a retry when the session check hits a ${failure}`, async ({ page }) => {
    await signIn(page, '/#/employees');
    const token = await storedToken(page);

    await page.route(`${API}/me`, route =>
      failure === 'server error' ? route.fulfill({ status: 500, body: 'oops' }) : route.abort(),
    );
    await page.reload();
    await expect(page.locator(heading)).toHaveText('We could not check your session');
    expect(await storedToken(page)).toBe(token);

    await page.unroute(`${API}/me`);
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.locator(heading)).toHaveText('Employees');
  });
}

test('fits a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#/');
  await expect(signInButton(page)).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
