const API_URL: string = import.meta.env.VITE_API_URL ?? '/api';
const TIMEOUT_MS = 15_000;

export interface User {
  id: number;
  name: string;
  email: string;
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
