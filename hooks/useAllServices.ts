/**
 * useAllServices.ts
 *
 * Fetches dashboard data from all four services in parallel:
 *   - Pen Testing  (port 8107) — engagements, findings, applications
 *   - Bug Bounty   (port 8005) — programs, submissions, earnings
 *   - AI Red Team  (port 8004) — programs, submissions
 *   - Challenge    (port 8003) — programs, submissions
 *
 * Each service is fetched independently so a failure in one does not
 * block the others.
 */

import { useState, useEffect, useCallback } from 'react';
import { engagementApi, applicationApi, findingApi, earningsApi } from '../services/api';
import {
  bugBountyApi,
  aiRedTeamApi,
  challengeApi,
  type ServiceDashboard,
  type ServiceEarnings,
} from '../services/platformApi';
import type { Engagement, Application, Finding, EarningsSummary } from '../services/api';

export interface AllServicesData {
  // Pen service
  penEngagements:  Engagement[];
  penApplications: Application[];
  penFindings:     Finding[];
  penEarnings:     EarningsSummary | null;

  // Bug bounty
  bugBountyDashboard:  ServiceDashboard | null;
  bugBountyEarnings:   ServiceEarnings  | null;

  // AI red team
  aiRedTeamDashboard: ServiceDashboard | null;

  // Challenge
  challengeDashboard: ServiceDashboard | null;

  // Loading / error per service
  loading: {
    pen:       boolean;
    bugBounty: boolean;
    aiRedTeam: boolean;
    challenge: boolean;
  };
  errors: {
    pen:       string | null;
    bugBounty: string | null;
    aiRedTeam: string | null;
    challenge: string | null;
  };

  refresh: () => Promise<void>;
}

export function useAllServices(): AllServicesData {
  const [penEngagements,  setPenEngagements]  = useState<Engagement[]>([]);
  const [penApplications, setPenApplications] = useState<Application[]>([]);
  const [penFindings,     setPenFindings]     = useState<Finding[]>([]);
  const [penEarnings,     setPenEarnings]     = useState<EarningsSummary | null>(null);

  const [bugBountyDashboard, setBugBountyDashboard] = useState<ServiceDashboard | null>(null);
  const [bugBountyEarnings,  setBugBountyEarnings]  = useState<ServiceEarnings | null>(null);
  const [aiRedTeamDashboard, setAiRedTeamDashboard] = useState<ServiceDashboard | null>(null);
  const [challengeDashboard, setChallengeDashboard] = useState<ServiceDashboard | null>(null);

  const [loading, setLoading] = useState({
    pen: true, bugBounty: true, aiRedTeam: true, challenge: true,
  });
  const [errors, setErrors] = useState({
    pen: null as string | null,
    bugBounty: null as string | null,
    aiRedTeam: null as string | null,
    challenge: null as string | null,
  });

  const fetchPen = useCallback(async () => {
    setLoading(prev => ({ ...prev, pen: true }));
    try {
      const [engRes, appRes, findRes, earnRes] = await Promise.all([
        engagementApi.list(),
        applicationApi.list(),
        findingApi.list(),
        earningsApi.summary(),
      ]);
      setPenEngagements(engRes.data  ?? []);
      setPenApplications(appRes.data ?? []);
      setPenFindings(findRes.data    ?? []);
      setPenEarnings(earnRes.data    ?? null);
      setErrors(prev => ({ ...prev, pen: null }));
    } catch (err: any) {
      setErrors(prev => ({
        ...prev,
        pen: err?.response?.data?.message || err?.message || 'Failed to load pen service data',
      }));
    } finally {
      setLoading(prev => ({ ...prev, pen: false }));
    }
  }, []);

  const fetchBugBounty = useCallback(async () => {
    setLoading(prev => ({ ...prev, bugBounty: true }));
    try {
      const [dashRes, earnRes] = await Promise.all([
        bugBountyApi.dashboard(),
        bugBountyApi.earnings(),
      ]);
      setBugBountyDashboard(dashRes.data ?? null);
      setBugBountyEarnings(earnRes.data  ?? null);
      setErrors(prev => ({ ...prev, bugBounty: null }));
    } catch (err: any) {
      setErrors(prev => ({
        ...prev,
        bugBounty: err?.response?.data?.detail || err?.message || 'Failed to load bug bounty data',
      }));
    } finally {
      setLoading(prev => ({ ...prev, bugBounty: false }));
    }
  }, []);

  const fetchAiRedTeam = useCallback(async () => {
    setLoading(prev => ({ ...prev, aiRedTeam: true }));
    try {
      const res = await aiRedTeamApi.dashboard();
      setAiRedTeamDashboard(res.data ?? null);
      setErrors(prev => ({ ...prev, aiRedTeam: null }));
    } catch (err: any) {
      setErrors(prev => ({
        ...prev,
        aiRedTeam: err?.response?.data?.detail || err?.message || 'Failed to load AI red team data',
      }));
    } finally {
      setLoading(prev => ({ ...prev, aiRedTeam: false }));
    }
  }, []);

  const fetchChallenge = useCallback(async () => {
    setLoading(prev => ({ ...prev, challenge: true }));
    try {
      const res = await challengeApi.dashboard();
      setChallengeDashboard(res.data ?? null);
      setErrors(prev => ({ ...prev, challenge: null }));
    } catch (err: any) {
      setErrors(prev => ({
        ...prev,
        challenge: err?.response?.data?.detail || err?.message || 'Failed to load challenge data',
      }));
    } finally {
      setLoading(prev => ({ ...prev, challenge: false }));
    }
  }, []);

  const refresh = useCallback(async () => {
    // Run all four service fetches in parallel, independently
    await Promise.allSettled([
      fetchPen(),
      fetchBugBounty(),
      fetchAiRedTeam(),
      fetchChallenge(),
    ]);
  }, [fetchPen, fetchBugBounty, fetchAiRedTeam, fetchChallenge]);

  useEffect(() => {
    refresh();
  }, []);

  return {
    penEngagements,
    penApplications,
    penFindings,
    penEarnings,
    bugBountyDashboard,
    bugBountyEarnings,
    aiRedTeamDashboard,
    challengeDashboard,
    loading,
    errors,
    refresh,
  };
}
