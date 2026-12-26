/**
 * api.ts
 *
 * Pen-service researcher API (port 8107).
 * Uses its own JWT Bearer token auth via /api/auth/login.
 *
 * FIXES APPLIED:
 *  1. Hardcoded IP replaced with IP constant (update YOUR_ACTUAL_IP)
 *  2. applicationApi.apply  → fixed endpoint /api/researcher/applications
 *  3. invitationApi.respond → fixed payload { action } not { status }
 *  4. profileApi.update     → changed PATCH to PUT
 *  5. Login response type   → added user field to interface
 */

import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const DEFAULT_API_HOST = 'https://antcrowd.vercel.app';
const BASE_URL = (
  process.env.EXPO_PUBLIC_PEN_RESEARCHER_URL || `${DEFAULT_API_HOST}/api/pen-researcher`
).replace(/\/$/, '');
const PEN_ORG_URL = (
  process.env.EXPO_PUBLIC_PEN_ORG_URL || `${DEFAULT_API_HOST}/api/pen`
).replace(/\/$/, '');

const TOKEN_KEY = 'antcrowd_researcher_token';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 45000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
    return Promise.reject(error);
  }
);

export const tokenStore = {
  get:   () => SecureStore.getItemAsync(TOKEN_KEY),
  set:   (t: string) => SecureStore.setItemAsync(TOKEN_KEY, t),
  clear: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};

// ─── Interfaces ──────────────────────────────────────────────────────────────
export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: string;
  orgId: number;
  researcherId: number;
}

export interface ResearcherProfile {
  id: number;
  fullName: string;
  handle: string;
  email: string;
  phone: string;
  bio: string;
  skills: string;
  specialization: string;
  experienceLevel: string;
  photoUrl?: string;
  socialLinks: {
    github?: string;
    linkedin?: string;
    x?: string;
    website?: string;
  };
}

export interface Engagement {
  id: number;
  organizationId: number;
  title: string;
  target: string;
  type: string;
  mode: string;
  testerPool: string;
  deadline: string;
  budget: number;
  scope: string;
  outOfScope: string;
  status: string;
  triageSlaHours: number;
  applicants: number;
  approved: number;
  visibility: string;
}

export interface Application {
  id: number;
  engagementId: number;
  engagementName: string;
  researcherId: number;
  researcherName: string;
  researcherType: string;
  status: string;
  assignedBy: string;
  createdAt: string;
}

export interface Invitation {
  id: number;
  engagementId: number;
  researcherId: number;
  status: string;
  invitedAt: string;
}

export interface Finding {
  id: number;
  jobId: number;
  jobTitle: string;
  title: string;
  severity: string;
  status: string;
  poc: string;
  remediation: string;
  submittedBy: string;
  cvss: number;
  evidenceUrl: string;
  assetPath: string;
  cwe: string;
  duplicateOf: number;
  slaDueAt: string;
  slaBreached: boolean;
  bounty: number;
  reviewComment: string;
  paymentReference: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface EarningsSummary {
  totalEarned: number;
  pendingPayouts: number;
  paidHistory: PayoutRecord[];
  pendingFindings: Finding[];
}

export interface PayoutRecord {
  amount: number;
  reference: string;
  paidAt: string;
}

export interface LeaderboardEntry {
  researcherId: number;
  researcherName: string;
  points: number;
}

export interface FindingSubmitPayload {
  engagementId: number;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'informational';
  cvss: string;
  poc: string;
  remediation: string;
  evidenceUrl: string;
  assetPath: string;
  cwe: string;
}

// ─── API functions ────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{
      access_token: string;
      token: string;
      token_type: string;
      user: AuthUser;
    }>('/api/auth/login', { email, password }),
  bootstrap: async (sessionCookie: string) => {
    const res = await fetch(`${BASE_URL}/api/auth/bootstrap`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `antcrowd_session=${sessionCookie}`,
      },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body?.error || `Bootstrap failed: ${res.status}`);
    }
    return res.json() as Promise<{
      access_token: string;
      token: string;
      token_type: string;
      user: AuthUser;
    }>;
  },
  me: () => api.get<AuthUser>('/api/auth/me'),
};

export const profileApi = {
  get: () => api.get<ResearcherProfile>('/api/researcher/profile'),
  // FIX: PUT not PATCH (backend accepts both but PUT is the primary method)
  update: (payload: Partial<ResearcherProfile>) =>
    api.put<ResearcherProfile>('/api/researcher/profile', payload),
  uploadPhoto: (photoDataUrl: string) =>
    api.post('/api/researcher/profile/photo', { photoDataUrl }),
};

export const engagementApi = {
  list: () => api.get<Engagement[]>('/api/researcher/engagements'),
};

export const applicationApi = {
  list: () => api.get<Application[]>('/api/researcher/applications'),
  // FIX: was /api/applications — correct path is /api/researcher/applications
  apply: (engagementId: number) =>
    api.post('/api/researcher/applications', { engagementId }),
};

export const invitationApi = {
  list: () => api.get<Invitation[]>('/api/researcher/invitations'),
  // FIX: payload is { action } not { status }
  respond: (invitationId: number, action: 'accepted' | 'declined') =>
    api.post(`/api/researcher/invitations/${invitationId}/respond`, { action }),
};

export const findingApi = {
  list: () => api.get<Finding[]>('/api/researcher/findings'),
  submit: (payload: FindingSubmitPayload) =>
    api.post('/api/researcher/findings', payload),
};

export const notificationApi = {
  list: () => api.get<Notification[]>('/api/researcher/notifications'),
  markRead: (id: number) =>
    api.patch(`/api/researcher/notifications/${id}/read`),
};

export const earningsApi = {
  summary: () => api.get<EarningsSummary>('/api/researcher/earnings'),
};

export const leaderboardApi = {
  list: async () => {
    const orgApi = axios.create({
      baseURL: PEN_ORG_URL,
      timeout: 45000,
      headers: { 'Content-Type': 'application/json' },
    });

    const res = await orgApi.get<LeaderboardEntry[]>('/api/leaderboard');
    const data = Array.isArray(res.data) ? [...res.data] : [];
    data.sort((a, b) => (b.points ?? 0) - (a.points ?? 0));
    return { ...res, data };
  },
};
