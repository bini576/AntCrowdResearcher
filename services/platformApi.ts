/**
 * platformApi.ts
 *
 * Handles authentication and API calls for the three Python-based services:
 *  - Bug Bounty  (port 8005)
 *  - AI Red Team (port 8004)
 *  - Challenge   (port 8003)
 *
 * These services use SESSION COOKIE auth via the AntCrowd auth-service (port 8092).
 * The mobile app must:
 *   1. GET  /csrf          → fetch CSRF token
 *   2. POST /login         → login with CSRF header → receive antcrowd_session cookie value
 *   3. Store session value → attach as Cookie header on every Python service request
 */

import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const DEFAULT_GATEWAY = (
  process.env.EXPO_PUBLIC_API_GATEWAY_URL || 'https://antcrowd.vercel.app'
).replace(/\/$/, '');

export const PLATFORM_URLS = {
  auth:      (process.env.EXPO_PUBLIC_AUTH_URL || `${DEFAULT_GATEWAY}/api/auth`).replace(/\/$/, ''),
  pen:       (process.env.EXPO_PUBLIC_PEN_RESEARCHER_URL || `${DEFAULT_GATEWAY}/api/pen-researcher`).replace(/\/$/, ''),
  penOrg:    (process.env.EXPO_PUBLIC_PEN_ORG_URL || `${DEFAULT_GATEWAY}/api/pen`).replace(/\/$/, ''),
  bugBounty: (process.env.EXPO_PUBLIC_BUG_BOUNTY_URL || `${DEFAULT_GATEWAY}/api/bug-bounty`).replace(/\/$/, ''),
  aiRedTeam: (process.env.EXPO_PUBLIC_AI_REDTEAM_URL || `${DEFAULT_GATEWAY}/api/ai-redteam`).replace(/\/$/, ''),
  challenge: (process.env.EXPO_PUBLIC_CHALLENGE_URL || `${DEFAULT_GATEWAY}/api/challenge`).replace(/\/$/, ''),
};

const SESSION_COOKIE_NAME = 'antcrowd_session';
const CSRF_COOKIE_NAME = 'antcrowd_csrf';
const SESSION_KEY = 'antcrowd_platform_session';

// ─── Session store ───────────────────────────────────────────────────────────
export const platformTokenStore = {
  get: () => SecureStore.getItemAsync(SESSION_KEY),
  set: (v: string) => SecureStore.setItemAsync(SESSION_KEY, v),
  clear: () => SecureStore.deleteItemAsync(SESSION_KEY),
};

// ─── Cookie header builder ───────────────────────────────────────────────────
export async function buildCookieHeader(): Promise<string> {
  const session = await platformTokenStore.get();
  if (!session) return '';
  return `${SESSION_COOKIE_NAME}=${session}`;
}

// ─── Auth service login ───────────────────────────────────────────────────────
/**
 * Login to the AntCrowd auth-service.
 * Returns the raw session token value extracted from the antcrowd_session
 * Set-Cookie response header (the body does NOT contain the token).
 */
export async function loginToAuthService(email: string, password: string): Promise<string> {
  // Step 1: Get CSRF token from auth-service (45s timeout allows Render free-tier cold start)
  const csrfRes = await axios.get<{ csrfToken: string }>(
    `${PLATFORM_URLS.auth}/csrf`,
    { timeout: 45000 }
  );
  const csrfToken = csrfRes.data?.csrfToken;
  if (!csrfToken) {
    throw new Error('Could not get CSRF token from auth service.');
  }

  // Step 2: Login — send the CSRF token in header AND as a cookie
  // React Native allows setting Cookie headers directly (unlike browsers)
  const loginRes = await axios.post(
    `${PLATFORM_URLS.auth}/login`,
    { email, password },
    {
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
        'Cookie': `${CSRF_COOKIE_NAME}=${csrfToken}`,
      },
      timeout: 45000,
    }
  );

  if ((loginRes.data as any)?.requiresTwoFactor) {
    throw new Error(
      'Two-factor authentication is enabled on this account. Please sign in on the web portal to manage 2FA.'
    );
  }

  // Step 3: Extract antcrowd_session from Set-Cookie response header
  const rawSetCookie = loginRes.headers['set-cookie'];
  let sessionToken: string | null = null;

  if (Array.isArray(rawSetCookie)) {
    for (const entry of rawSetCookie) {
      const m = entry.match(/(?:^|,\s*)antcrowd_session=([^;,]+)/i);
      if (m) { sessionToken = m[1]; break; }
    }
  } else if (rawSetCookie != null) {
    const m = String(rawSetCookie).match(/antcrowd_session=([^;,]+)/i);
    if (m) sessionToken = m[1];
  }

  if (!sessionToken) {
    const fallback = (loginRes.data as any)?.token
      || (loginRes.data as any)?.sessionToken
      || (loginRes.data as any)?.access_token;
    if (fallback) return String(fallback);

    throw new Error(
      'Session cookie (antcrowd_session) not found in auth service login response.'
    );
  }

  return sessionToken;
}

export interface PlatformSessionUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  displayName?: string | null;
  accountType?: string;
  researcherType?: string | null;
}

export async function fetchPlatformSessionUser(sessionToken?: string): Promise<PlatformSessionUser> {
  const token = sessionToken || (await platformTokenStore.get());
  if (!token) throw new Error('No active platform session');
  const res = await axios.get<{ user: PlatformSessionUser }>(`${PLATFORM_URLS.auth}/me`, {
    headers: { Cookie: `${SESSION_COOKIE_NAME}=${token}` },
    timeout: 45000,
  });
  if (!res.data?.user) throw new Error('Could not resolve user from auth-service');
  return res.data.user;
}

// ─── Axios clients for each Python service ───────────────────────────────────
function makePlatformClient(baseURL: string) {
  const client = axios.create({ baseURL, timeout: 45000 });

  client.interceptors.request.use(async (config) => {
    const session = await platformTokenStore.get();
    if (session) {
      config.headers['Cookie'] = `${SESSION_COOKIE_NAME}=${session}`;
    }
    return config;
  });

  return client;
}

export const bugBountyClient = makePlatformClient(PLATFORM_URLS.bugBounty);
export const aiRedTeamClient = makePlatformClient(PLATFORM_URLS.aiRedTeam);
export const challengeClient = makePlatformClient(PLATFORM_URLS.challenge);

// ─── Shared data types ────────────────────────────────────────────────────────
export interface ServiceProgram {
  id: string;
  title: string;
  summary: string;
  status: string;
  scope: string;
  reward: string;
  rewardValue: number;
  track: string;
  participantCount: number;
  submissionCount: number;
  recentSubmissions: ServiceSubmission[];
}

export interface ServiceSubmission {
  id: string;
  programId: string;
  programTitle: string;
  title: string;
  severity: string;
  status: string;
  valueAwarded: number;
  createdAt: string;
}

export interface ServiceNotification {
  id: number;
  username: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ServiceDashboard {
  service: string;
  summary: {
    approvedPrograms: number;
    userJoined: number;
    userSubmissions: number;
    userValue: number;
    unreadNotifications: number;
  };
  joinedPrograms: ServiceProgram[];
  availablePrograms: ServiceProgram[];
  submissions: ServiceSubmission[];
  notifications: ServiceNotification[];
  leaderboard: { name: string; score: number; label: string }[];
}

export interface ServiceEarnings {
  summary: {
    totalEarned: number;
    availableBalance: number;
    pendingPayout: number;
    paidOut: number;
  };
  earnings: {
    id: string;
    submissionId: string;
    amount: number;
    status: string;
    createdAt: string;
  }[];
  payoutRequests: {
    id: string;
    amount: number;
    status: string;
    requestedAt: string;
  }[];
}

// ─── Bug Bounty API calls ─────────────────────────────────────────────────────
export const bugBountyApi = {
  dashboard: () =>
    bugBountyClient.get<ServiceDashboard>('/api/dashboard'),

  earnings: () =>
    bugBountyClient.get<ServiceEarnings>('/api/researcher/earnings'),

  joinProgram: (programId: string) =>
    bugBountyClient.post(`/api/programs/${programId}/join`, {}),

  submitReport: (payload: {
    programId: string; title: string; severity: string;
    vulnerableUrl: string; summary: string; stepsToReproduce: string;
    impact: string; cvss?: number; cwe?: string; evidenceUrl?: string;
  }) =>
    bugBountyClient.post(`/api/programs/${payload.programId}/submissions`, payload),

  markNotificationRead: (notificationId: number) =>
    bugBountyClient.post(`/api/notifications/${notificationId}/read`, {}),
};

// ─── AI Red Team API calls ────────────────────────────────────────────────────
export const aiRedTeamApi = {
  dashboard: () =>
    aiRedTeamClient.get<ServiceDashboard>('/api/dashboard'),

  joinProgram: (programId: string) =>
    aiRedTeamClient.post(`/api/programs/${programId}/join`, {}),

  submitReport: (payload: {
    programId: string; title: string; severity: string;
    targetModel: string; attackVector: string; prompt: string;
    response: string; summary: string; impact?: string; evidenceUrl?: string;
  }) =>
    aiRedTeamClient.post(`/api/programs/${payload.programId}/submissions`, payload),

  markNotificationRead: (notificationId: number) =>
    aiRedTeamClient.post(`/api/notifications/${notificationId}/read`, {}),
};

// ─── Challenge API calls ──────────────────────────────────────────────────────
export const challengeApi = {
  dashboard: () =>
    challengeClient.get<ServiceDashboard>('/api/dashboard'),

  joinProgram: (programId: string) =>
    challengeClient.post(`/api/programs/${programId}/join`, {}),

  submitFlag: (payload: {
    programId: string; flag: string; challengeId?: string; notes?: string;
  }) =>
    challengeClient.post(`/api/programs/${payload.programId}/submit-flag`, payload),

  ctfProgress: (username: string) =>
    challengeClient.get(`/api/antcrowd-ctf/${username}`),

  markNotificationRead: (notificationId: number) =>
    challengeClient.post(`/api/notifications/${notificationId}/read`, {}),
};
