import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import {
  clearStoredUser,
  clearToken,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
  type StoredUser,
} from '../lib/storage';

type AuthState = {
  user: StoredUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    setTokenState(getToken());
    setUser(getStoredUser());
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      async login(email, password) {
        const res = await api.post('/auth/login', { email, password });
        const nextToken = res.data?.token as string;
        const nextUser = res.data?.user as StoredUser;
        setToken(nextToken);
        setStoredUser(nextUser);
        setTokenState(nextToken);
        setUser(nextUser);
      },
      logout() {
        clearToken();
        clearStoredUser();
        setTokenState(null);
        setUser(null);
      },
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  return ctx;
}
