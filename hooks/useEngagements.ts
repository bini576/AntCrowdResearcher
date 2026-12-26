import { useState, useEffect, useCallback } from 'react';
import { engagementApi, applicationApi, invitationApi, Engagement, Application, Invitation } from '../services/api';

export function useEngagements() {
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [engRes, appRes, invRes] = await Promise.all([
        engagementApi.list(),
        applicationApi.list(),
        invitationApi.list(),
      ]);
      setEngagements(engRes.data);
      setApplications(appRes.data);
      setInvitations(invRes.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load engagements');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filterByService = (type: string) =>
    engagements.filter((e) => {
      switch (type) {
        case 'pentest':
          return e.type === 'pentest' || e.type === 'pen' || e.type === 'penetration';
        case 'bugBounty':
          return e.type === 'bug_bounty' || e.type === 'bugbounty';
        case 'aiRedTeam':
          return e.type === 'ai_redteam' || e.type === 'ai_red_team';
        case 'challenge':
          return e.type === 'challenge' || e.type === 'ctf';
        default:
          return false;
      }
    });

  const respondToInvitation = async (id: number, status: 'accepted' | 'declined') => {
    await invitationApi.respond(id, status);
    await fetchAll(); // refresh
  };

  return { engagements, applications, invitations, loading, error, refresh: fetchAll, filterByService, respondToInvitation };
}
