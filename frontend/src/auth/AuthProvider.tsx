import { useEffect, useState, type ReactNode } from 'react';
import * as api from './api';
import { AuthContext, type Session } from './AuthContext';

const TOKEN_KEY = 'hrmis.auth.token';

const EXPIRED_NOTICE = 'Your session has ended. Sign in again to continue.';
const NOT_REVOKED_NOTICE =
  'You are signed out on this device, but we could not end your session on the server. ' +
  'It may stay active there until it expires.';

const storedSession = (): Session =>
  localStorage.getItem(TOKEN_KEY) ? { status: 'checking' } : { status: 'guest' };

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(storedSession);

  // Ask the server whether the stored token still works.
  useEffect(() => {
    if (session.status !== 'checking') return;

    const token = localStorage.getItem(TOKEN_KEY);
    const controller = new AbortController();

    if (token) {
      api.fetchMe(token, controller.signal).then(
        ({ user }) => {
          if (!controller.signal.aborted) setSession({ status: 'user', user });
        },
        (error: api.ApiError) => {
          if (controller.signal.aborted) return;
          if (error.status === 401) {
            localStorage.removeItem(TOKEN_KEY);
            setSession({ status: 'guest', notice: EXPIRED_NOTICE });
          } else {
            setSession({ status: 'unreachable' });
          }
        },
      );
    }

    return () => controller.abort();
  }, [session]);

  // Follow a sign-in or sign-out made in another tab.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === TOKEN_KEY || event.key === null) setSession(storedSession());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const signIn = async (email: string, password: string) => {
    const { user, token } = await api.login(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    setSession({ status: 'user', user });
  };

  // Sign out here first, so a slow or failing server never keeps the app open.
  const signOut = () => {
    const token = localStorage.getItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setSession({ status: 'guest' });
    if (!token) return;

    api.logout(token).catch((error: api.ApiError) => {
      if (error.status === 401) return; // The token was already invalid.
      setSession(current =>
        current.status === 'guest' ? { status: 'guest', notice: NOT_REVOKED_NOTICE } : current,
      );
    });
  };

  const retry = () => setSession(storedSession());

  return (
    <AuthContext.Provider value={{ session, signIn, signOut, retry }}>
      {children}
    </AuthContext.Provider>
  );
}
