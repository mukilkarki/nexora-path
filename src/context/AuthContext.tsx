import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import type { StudentProfile } from '../types/nexora';

interface AuthContextValue {
  user: User | null;
  profile: StudentProfile | null;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<StudentProfile | null>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<StudentProfile | null>;
  apiFetch: <T>(path: string, init?: RequestInit) => Promise<T>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const getToken = useCallback(async (targetUser?: User | null): Promise<string | null> => {
    const activeUser = targetUser ?? auth.currentUser;
    if (!activeUser) return null;
    try {
      return await activeUser.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const apiFetch = useCallback(
    async <T,>(path: string, init?: RequestInit): Promise<T> => {
      const token = await getToken();
      const headers = new Headers(init?.headers);
      if (init?.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      const response = await fetch(path, {
        ...init,
        headers,
      });

      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? await response.json()
        : { error: await response.text() };

      if (!response.ok) {
        throw new Error(payload?.error || `Request failed (${response.status})`);
      }

      return payload as T;
    },
    [getToken]
  );

  const fetchProfileForUser = useCallback(
    async (firebaseUser: User | null): Promise<StudentProfile | null> => {
      if (!firebaseUser) {
        setProfile(null);
        return null;
      }
      try {
        const token = await firebaseUser.getIdToken();
        const res = await fetch('/api/profile', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          throw new Error('Could not synchronize student profile');
        }
        const data = (await res.json()) as { profile: StudentProfile };
        setProfile(data.profile);
        return data.profile;
      } catch (err) {
        console.error('Profile sync failed:', err);
        return null;
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await fetchProfileForUser(nextUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [fetchProfileForUser]);

  const signInWithGoogle = useCallback(async (): Promise<StudentProfile | null> => {
    setAuthError(null);
    try {
      const credential = await signInWithPopup(auth, googleAuthProvider);
      setUser(credential.user);
      const synced = await fetchProfileForUser(credential.user);
      return synced;
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Sign-in popup was closed before completion. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the Google Sign-In popup. Please allow popups for this site.');
      } else {
        setAuthError('Unable to complete Google Sign-In right now. Please try again.');
      }
      return null;
    }
  }, [fetchProfileForUser]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setUser(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    return await fetchProfileForUser(auth.currentUser);
  }, [fetchProfileForUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        authError,
        signInWithGoogle,
        signOutUser,
        refreshProfile,
        apiFetch,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
