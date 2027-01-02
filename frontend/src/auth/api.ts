const API_URL: string = import.meta.env.VITE_API_URL ?? '/api';
const TIMEOUT_MS = 15_000;

export const TOKEN_KEY = 'hrmis.auth.token';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface PendingLeave {
  id: number;
  employee: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  days: number;
}

export interface DashboardData {
  stats: {
    total_employees: number;
    active_employees: number;
    new_hires_this_month: number;
    present_today: number;
    late_today: number;
    absent_today: number;
    on_leave_today: number;
    attendance_rate: number;
    pending_leaves: number;
  };
  attendance_today: { present: number; late: number; on_leave: number; absent: number };
  /** The earliest few; `stats.pending_leaves` is the full count. */
  pending_leave_requests: PendingLeave[];
  department_distribution: { department: string; count: number }[];
  monthly_headcount: { month: string; count: number }[];
}

/** `status` is the HTTP status, or 0 when no usable response arrived. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message = '') {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  { token, body, ...init }: { token?: string; body?: object } & Pick<RequestInit, 'method' | 'signal' | 'keepalive'>,
): Promise<T> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  let response: Response;
  let data: (T & { message?: string }) | null;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: init.signal ? AbortSignal.any([init.signal, timeout]) : timeout,
      headers: {
        Accept: 'application/json',
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
    data = await response.json().catch(() => null);
  } catch {
    throw new ApiError(0);
  }

  if (!response.ok) throw new ApiError(response.status, data?.message);
  if (!data) throw new ApiError(0);
  return data;
}

export const login = (email: string, password: string) =>
  request<{ user: User; token: string }>('/login', { method: 'POST', body: { email, password } });

export const fetchMe = (token: string, signal: AbortSignal) =>
  request<{ user: User }>('/me', { token, signal });

// keepalive lets the request finish if the tab is closed right after signing out.
export const logout = (token: string) =>
  request<{ message: string }>('/logout', { method: 'POST', token, keepalive: true });

export const fetchDashboard = (token: string, signal: AbortSignal) =>
  request<DashboardData>('/dashboard', { token, signal });

export const approveLeave = (token: string, id: number) =>
  request<{ id: number }>(`/leave-requests/${id}/approve`, { method: 'POST', token });

export const rejectLeave = (token: string, id: number) =>
  request<{ id: number }>(`/leave-requests/${id}/reject`, { method: 'POST', token });

export const runPayroll = (token: string) =>
  request<{ message: string; records_count: number }>('/payroll/run', { method: 'POST', token });
