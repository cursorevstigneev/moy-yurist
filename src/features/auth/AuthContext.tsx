import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import * as authApi from './api';
import type { User } from './types';
import { AuthApiError } from './types';
import { deleteItem, getItem, setItem } from '@/src/lib/storage';

const TOKEN_KEY = 'moy_yurist_auth_token';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  token: string | null;
  isNewUserPendingProfile: boolean;
  requestOtp: (phone: string) => Promise<{ expiresInSec: number }>;
  verifyOtp: (phone: string, code: string) => Promise<{ isNewUser: boolean }>;
  completeProfile: (data: { name: string; email?: string }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isNewUserPendingProfile, setIsNewUserPendingProfile] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const saved = await getItem(TOKEN_KEY);
        if (!saved) {
          if (!cancelled) setStatus('signedOut');
          return;
        }

        const me = await authApi.getMe(saved);
        if (cancelled) return;

        // Mock API is in-memory: after reload sessions are gone.
        // Keep token only if /me succeeds.
        setToken(saved);
        setUser(me);
        setIsNewUserPendingProfile(!me.name);
        setStatus('signedIn');
      } catch {
        await deleteItem(TOKEN_KEY);
        if (!cancelled) {
          setToken(null);
          setUser(null);
          setIsNewUserPendingProfile(false);
          setStatus('signedOut');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const requestOtp = useCallback(async (phone: string) => {
    const result = await authApi.requestOtp(phone);
    return { expiresInSec: result.expiresInSec };
  }, []);

  const verifyOtp = useCallback(async (phone: string, code: string) => {
    const result = await authApi.verifyOtp(phone, code);
    await setItem(TOKEN_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
    setIsNewUserPendingProfile(result.isNewUser || !result.user.name);
    setStatus('signedIn');
    return { isNewUser: result.isNewUser || !result.user.name };
  }, []);

  const completeProfile = useCallback(
    async (data: { name: string; email?: string }) => {
      if (!token) {
        throw new AuthApiError('unauthorized', 'Нет активной сессии');
      }
      const updated = await authApi.updateMe(token, data);
      setUser(updated);
      setIsNewUserPendingProfile(false);
    },
    [token],
  );

  const signOut = useCallback(async () => {
    if (token) {
      try {
        await authApi.revokeSession(token);
      } catch {
        // ignore
      }
    }
    await deleteItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setIsNewUserPendingProfile(false);
    setStatus('signedOut');
  }, [token]);

  const refreshMe = useCallback(async () => {
    if (!token) return;
    const me = await authApi.getMe(token);
    setUser(me);
    setIsNewUserPendingProfile(!me.name);
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      token,
      isNewUserPendingProfile,
      requestOtp,
      verifyOtp,
      completeProfile,
      signOut,
      refreshMe,
    }),
    [
      status,
      user,
      token,
      isNewUserPendingProfile,
      requestOtp,
      verifyOtp,
      completeProfile,
      signOut,
      refreshMe,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return ctx;
}
