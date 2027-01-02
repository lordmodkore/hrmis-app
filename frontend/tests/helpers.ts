import { expect, type Page } from '@playwright/test';

export const API = 'http://127.0.0.1:8110/api';
export const TOKEN_KEY = 'hrmis.auth.token';

// Local accounts created by backend/database/seeders/RolePermissionSeeder.php.
export const ADMIN = { email: 'admin@hrmis.local', password: 'password' };
export const HR = { email: 'hr@hrmis.local', password: 'password' };

export const routes = [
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

export const emailField = (page: Page) => page.getByLabel('Email');
export const passwordField = (page: Page) => page.getByLabel('Password');
export const signInButton = (page: Page) => page.getByRole('button', { name: 'Sign in' });
export const logoutButton = (page: Page) =>
  page.locator('header').getByRole('button', { name: 'Log out' });

export async function fillLogin(page: Page, account = ADMIN) {
  await emailField(page).fill(account.email);
  await passwordField(page).fill(account.password);
}

export async function signIn(page: Page, route = '/#/', account = ADMIN) {
  await page.goto(route);
  await fillLogin(page, account);
  await signInButton(page).click();
  await expect(logoutButton(page)).toBeVisible();
}

export async function expectLoginPage(page: Page) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
  await expect(page.locator('aside')).toHaveCount(0);
}

export const storedToken = (page: Page) =>
  page.evaluate(key => localStorage.getItem(key), TOKEN_KEY);
