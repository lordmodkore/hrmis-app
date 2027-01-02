import { expect, test, type Page, type Route } from '@playwright/test';
import { API, expectLoginPage, signIn } from './helpers';

const dashboard = {
  stats: {
    total_employees: 12, active_employees: 11, new_hires_this_month: 2, present_today: 7, late_today: 2,
    absent_today: 1, on_leave_today: 2, attendance_rate: 75, pending_leaves: 2,
  },
  attendance_today: { present: 7, late: 2, on_leave: 2, absent: 1 },
  pending_leave_requests: [
    { id: 11, employee: 'Ana M. Reyes', leave_type: 'Vacation Leave', start_date: '2025-03-03', end_date: '2025-03-05', days: 3 },
    { id: 12, employee: 'Jose M. Garcia', leave_type: 'Service Incentive Leave', start_date: '2025-03-10', end_date: '2025-03-10', days: 1 },
  ],
  department_distribution: [{ department: 'Finance', count: 4 }, { department: 'Engineering', count: 7 }],
  monthly_headcount: [{ month: 'Feb 2025', count: 10 }, { month: 'Mar 2025', count: 12 }],
};

const answer = (route: Route, json: object, status = 200) =>
  route.fulfill({ status, headers: { 'Access-Control-Allow-Origin': '*' }, json });

const stubDashboard = (page: Page) =>
  page.route(`${API}/dashboard`, route => answer(route, dashboard));

const approveAna = (page: Page) => page.getByRole('button', { name: 'Approve leave for Ana M. Reyes' });
const approvalTitle = (page: Page) => page.getByRole('heading', { name: 'Needs your approval' });

test('shows empty states when there are no employees', async ({ page }) => {
  await signIn(page);
  const main = page.locator('main');
  for (const text of [
    'No pending leave requests', 'No employees on record yet',
    'No attendance to show yet', 'No active employees yet',
  ]) {
    await expect(main.getByText(text)).toBeVisible();
  }
  await expect(main).not.toContainText('NaN');
});

test('puts pending leave before the attendance and the charts', async ({ page }) => {
  await stubDashboard(page);
  await signIn(page);
  await expect(page.locator('main h2')).toHaveText([
    'Needs your approval', 'Headcount, last 6 months', 'Attendance today', 'Departments',
  ]);
  await expect(page.locator('main')).toContainText('2 leave requests waiting');
  await expect(page.getByRole('link', { name: 'Attendance rate' })).toContainText('75%');
});

for (const [button, action, outcome] of [
  ['Approve', 'approve', 'approved'],
  ['Decline', 'reject', 'declined'],
]) {
  test(`${button} sends the decision and removes the row`, async ({ page }) => {
    const sent: string[] = [];
    await stubDashboard(page);
    await page.route(`${API}/leave-requests/**`, route => {
      sent.push(`${route.request().method()} ${route.request().url()}`);
      return answer(route, { id: 11 });
    });
    await signIn(page);

    await page.getByRole('button', { name: `${button} leave for Ana M. Reyes` }).click();
    await expect(page.getByRole('status')).toHaveText(`Leave request for Ana M. Reyes ${outcome}.`);
    await expect(approveAna(page)).toHaveCount(0);
    await expect(page.locator('main')).toContainText('1 leave request waiting');
    await expect(approvalTitle(page)).toBeFocused();
    expect(sent).toEqual([`POST ${API}/leave-requests/11/${action}`]);
  });
}

test('keeps the row when the decision cannot be saved', async ({ page }) => {
  await stubDashboard(page);
  await page.route(`${API}/leave-requests/**`, route => answer(route, {}, 500));
  await signIn(page);

  await approveAna(page).click();
  await expect(page.getByRole('status')).toContainText('could not update the leave request');
  await expect(approveAna(page)).toBeEnabled();
});

test('removes a request someone else already handled', async ({ page }) => {
  await stubDashboard(page);
  await page.route(`${API}/leave-requests/**`, route =>
    answer(route, { message: 'Leave request is not pending' }, 422));
  await signIn(page);

  await approveAna(page).click();
  await expect(page.getByRole('status')).toContainText('already handled');
  await expect(approveAna(page)).toHaveCount(0);
});

test('fetches the next requests when more are waiting than the list shows', async ({ page }) => {
  let approved = false;
  const next = { ...dashboard.pending_leave_requests[1], id: 13, employee: 'Marco L. Aquino' };
  await page.route(`${API}/dashboard`, route => answer(route, {
    ...dashboard,
    stats: { ...dashboard.stats, pending_leaves: approved ? 2 : 3 },
    pending_leave_requests: approved
      ? [dashboard.pending_leave_requests[1], next]
      : dashboard.pending_leave_requests,
  }));
  await page.route(`${API}/leave-requests/**`, route => {
    approved = true;
    return answer(route, { id: 11 });
  });
  await signIn(page);

  await approveAna(page).click();
  await expect(page.getByText('Marco L. Aquino')).toBeVisible();
  await expect(approveAna(page)).toHaveCount(0);
});

test('offers a retry when the dashboard cannot be loaded', async ({ page }) => {
  await page.route(`${API}/dashboard`, route => answer(route, {}, 500));
  await signIn(page);
  await expect(page.getByRole('alert')).toContainText('could not load the dashboard');

  await page.unroute(`${API}/dashboard`);
  await stubDashboard(page);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(approvalTitle(page)).toBeVisible();
});

test('returns to the login page when the session has ended', async ({ page }) => {
  await stubDashboard(page);
  await signIn(page);
  await expect(approvalTitle(page)).toBeVisible();

  for (const path of ['me', 'leave-requests/11/approve']) {
    await page.route(`${API}/${path}`, route => answer(route, {}, 401));
  }
  await approveAna(page).click();
  await expectLoginPage(page);
  await expect(page.getByRole('alert')).toContainText('session has ended');
});

test('fits a narrow phone with 44px buttons', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await stubDashboard(page);
  await signIn(page);

  expect((await approveAna(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const overflow = await page.locator('main').evaluate(main => main.scrollWidth - main.clientWidth);
  expect(overflow).toBe(0);
});
