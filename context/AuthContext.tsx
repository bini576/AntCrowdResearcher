/**
 * AuthContext.tsx
 *
 * Manages dual authentication:
 *  - Pen-service JWT (Bearer token) → stored in 'antcrowd_researcher_token'
 *  - Platform session cookie value  → stored in 'antcrowd_platform_session'
 *
 * Both are obtained on login. All services become accessible after a
 * single sign-in with the researcher's credentials.
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { authApi, tokenStore, type AuthUser } from '../services/api';
import {
  fetchPlatformSessionUser,
  loginToAuthService,
  platformTokenStore,
  PLATFORM_URLS,
} from '../services/platformApi';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  hasPlatformSession: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({} as AuthContextValue);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]                       = useState<AuthUser | null>(null);
  const [loading, setLoading]                 = useState(true);
  const [hasPlatformSession, setHasPlatformSession] = useState(false);

  // On app start, restore session from secure storage
  useEffect(() => {
    (async () => {
      try {
        const [penToken, platformSession] = await Promise.all([
          tokenStore.get(),
          platformTokenStore.get(),
        ]);

        if (penToken) {
          const res = await authApi.me();
          if (res.data.role === 'researcher_external' || res.data.role === 'researcher_internal') {
            setUser(res.data);
            setHasPlatformSession(!!platformSession);
          } else {
            await Promise.all([tokenStore.clear(), platformTokenStore.clear()]);
          }
        } else if (platformSession) {
          const pUser = await fetchPlatformSessionUser(platformSession);
          if (pUser.accountType === 'researcher') {
            const fullName = [pUser.firstName, pUser.lastName].filter(Boolean).join(' ') || pUser.displayName || pUser.email;
            setUser({
              id: 0,
              email: pUser.email,
              fullName,
              role: pUser.researcherType === 'internal' ? 'researcher_internal' : 'researcher_external',
              orgId: 0,
              researcherId: 0,
            });
            setHasPlatformSession(true);
          } else {
            await platformTokenStore.clear();
          }
        }
      } catch {
        await Promise.all([tokenStore.clear(), platformTokenStore.clear()]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function signIn(email: string, password: string) {
    // ── Step 1: Login to auth-service with real credentials ──────────────
    let sessionToken: string;
    try {
      sessionToken = await loginToAuthService(email, password);
    } catch (err: any) {
      const msg = err?.message ?? '';
      if (msg.includes('401') || msg.includes('400') || msg.toLowerCase().includes('invalid')) {
        throw new Error('Invalid email or password.');
      }
      throw new Error(`Auth service error: ${msg}`);
    }

    // Store session token immediately (used by Bug Bounty, AI Red Team, Challenge)
    await platformTokenStore.set(sessionToken);
    setHasPlatformSession(true);

    // ── Step 2: Bootstrap pen-service using the session cookie (optional if pen-researcher isn't hosted) ────────────
    let penToken: string | null = null;
    try {
      const bootstrapRes = await axios.post(
        `${PLATFORM_URLS.pen}/api/auth/bootstrap`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            'Cookie': `antcrowd_session=${sessionToken}`,
          },
          timeout: 45000,
        }
      );
      penToken = bootstrapRes.data?.access_token || bootstrapRes.data?.token || null;
    } catch {
      penToken = null;
    }

    // ── Step 3: Store pen token if available, otherwise resolve identity from auth-service ───────────────────────
    let me: AuthUser | null = null;
    if (penToken) {
      await tokenStore.set(penToken);
      try {
        const meRes = await authApi.me();
        me = meRes.data;
      } catch {
        await tokenStore.clear();
      }
    }

    if (!me) {
      try {
        const pUser = await fetchPlatformSessionUser(sessionToken);
        if (pUser.accountType !== 'researcher') {
          await Promise.all([tokenStore.clear(), platformTokenStore.clear()]);
          setHasPlatformSession(false);
          throw new Error(
            `Access denied. Account type "${pUser.accountType ?? 'unknown'}" cannot use this app. ` +
            'This app is for AntCrowd researchers only.'
          );
        }
        const fullName = [pUser.firstName, pUser.lastName].filter(Boolean).join(' ') || pUser.displayName || pUser.email;
        me = {
          id: 0,
          email: pUser.email,
          fullName,
          role: pUser.researcherType === 'internal' ? 'researcher_internal' : 'researcher_external',
          orgId: 0,
          researcherId: 0,
        };
      } catch (err: any) {
        await Promise.all([tokenStore.clear(), platformTokenStore.clear()]);
        setHasPlatformSession(false);
        throw new Error(err?.message || 'Could not verify researcher session.');
      }
    }

    if (!me || (me.role !== 'researcher_external' && me.role !== 'researcher_internal')) {
      await Promise.all([tokenStore.clear(), platformTokenStore.clear()]);
      setHasPlatformSession(false);
      throw new Error(
        `Access denied. Account role "${me?.role ?? 'unknown'}" cannot use this app. ` +
        'This app is for AntCrowd researchers only.'
      );
    }

    setUser(me);
  }

  async function signOut() {
    await Promise.all([tokenStore.clear(), platformTokenStore.clear()]);
    setUser(null);
    setHasPlatformSession(false);
  }

  return (
    <AuthContext.Provider value={{ user, loading, hasPlatformSession, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
