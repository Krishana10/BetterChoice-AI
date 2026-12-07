import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchMe, login as loginRequest, logout as logoutRequest, register as registerRequest } from '@/src/api/auth';
import type { User } from '@/src/api/types';
import { onSessionEnd, readAccessToken } from '@/src/auth/session';

type AuthState = {
  ready: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await readAccessToken();
        if (token) {
          const me = await fetchMe();
          if (active) setUser(me);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setReady(true);
      }
    })();
    const unsubscribe = onSessionEnd(() => setUser(null));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      ready,
      user,
      login: async (email, password) => {
        setUser(await loginRequest(email.trim(), password));
      },
      register: async (fullName, email, password) => {
        setUser(await registerRequest(fullName.trim(), email.trim(), password));
      },
      logout: async () => {
        await logoutRequest();
        setUser(null);
      },
    }),
    [ready, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
