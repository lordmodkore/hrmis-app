import { createContext, useContext } from 'react';
import type { User } from './api';

export type Session =
  | { status: 'checking' }
  | { status: 'unreachable' }
  | { status: 'guest'; notice?: string }
  | { status: 'user'; user: User };

export interface Auth {
  session: Session;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  retry: () => void;
}

export const AuthContext = createContext<Auth | null>(null);

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
