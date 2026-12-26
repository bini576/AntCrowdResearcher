/**
 * app/(tabs)/index.tsx  —  Dashboard
 *
 * Refreshed: gradient hero, richer stats, pending invitations, active tasks,
 * recent findings, leaderboard teaser, and notification bell.
 */
import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, ScrollView, RefreshControl,
  TouchableOpacity, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth }          from '../../context/AuthContext';
import { useEngagements }   from '../../hooks/useEngagements';
import { useFindings }      from '../../hooks/useFindings';
import { useEarnings }      from '../../hooks/useEarnings';
import { useNotifications } from '../../hooks/useNotifications';
import { leaderboardApi }   from '../../services/api';
import type { LeaderboardEntry } from '../../services/api';

import StatCard      from '../../components/StatCard';
import EngagementCard from '../../components/EngagementCard';
import FindingCard   from '../../components/FindingCard';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState    from '../../components/EmptyState';
import ErrorBanner   from '../../components/ErrorBanner';
import { Colors, Spacing, FontSize, Radius, Shadow } from '../../constants/theme';

export default function Dashboard() {
  const { user } = useAuth();
  const { engagements, invitations, loading: engLoading, error: engError, refresh: refreshEng, respondToInvitation } = useEngagements();
  const { findings,   loading: findLoading, error: findError, refresh: refreshFind } = useFindings();
  const { summary,   loading: earnLoading, error: earnError, refresh: refreshEarn }  = useEarnings();
  const { unreadCount } = useNotifications();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [refreshing, setRefreshing]   = useState(false);

  const activeEngagements = engagements.filter(e => e.status === 'active' || e.status === 'in_retest');
  const openFindings      = findings.filter(f => f.status === 'open' || f.status === 'triaged');
  const highCritFindings  = findings.filter(f => f.severity === 'high' || f.severity === 'critical');
  const pendingInvites    = invitations.filter(i => i.status === 'pending');

  const fetchLeaderboard = async () => {
    try {
      const res = await leaderboardApi.list();
      setLeaderboard(res.data.slice(0, 3));
    } catch {}
  };

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshEng(), refreshFind(), refreshEarn(), fetchLeaderboard()]);
    setRefreshing(false);
  }, [refreshEng, refreshFind, refreshEarn]);

  useEffect(() => { fetchLeaderboard(); }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const firstName = user?.fullName?.split(' ')[0] || 'Researcher';

  if ((engLoading || findLoading || earnLoading) && !refreshing) {
    return <LoadingScreen message="Loading your dashboard…" />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshAll} tintColor={Colors.brand.primary} />}
      >
        {/* ── Hero gradient header */}
        <LinearGradient
          colors={['#0a1628', '#0D1525', Colors.bg.primary]}
          style={styles.hero}
        >
          <SafeAreaView edges={['top']}>
            <View style={styles.heroInner}>
              <View>
                <Text style={styles.greeting}>{greeting()}</Text>
                <Text style={styles.heroName}>{firstName} 👋</Text>
              </View>
              <TouchableOpacity
                style={[styles.bellBtn, Shadow.sm]}
                onPress={() => router.push('/(screens)/notifications')}
              >
                <MaterialCommunityIcons name="bell-outline" size={22} color={Colors.text.primary} />
                {unreadCount > 0 && (
                  <View style={styles.badgeDot}>
                    <Text style={styles.badgeNum}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.body}>
          {/* Errors */}
          {engError  && <ErrorBanner message={engError}  onRetry={refreshEng} />}
          {findError && <ErrorBanner message={findError} onRetry={refreshFind} />}
          {earnError && <ErrorBanner message={earnError} onRetry={refreshEarn} />}

          {/* Stats row */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.lg }}>
            <StatCard label="Active Tasks"   value={activeEngagements.length} icon="shield-check"  color={Colors.status.active} />
            <StatCard label="Open Findings"  value={openFindings.length}      icon="bug"            color={Colors.brand.primary} />
            <StatCard label="High / Critical" value={highCritFindings.length} icon="alert-circle"   color={Colors.severity.critical} />
            <StatCard label="Total Earned"   value={`$${(summary?.totalEarned ?? 0).toLocaleString()}`} icon="wallet" color={Colors.status.paid} />
          </ScrollView>

          {/* Pending Invitations */}
          {pendingInvites.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>⚡ PENDING INVITATIONS</Text>
              {pendingInvites.map(inv => (
                <View key={inv.id} style={[styles.inviteCard, Shadow.sm]}>
                  <MaterialCommunityIcons name="email-open-outline" size={20} color={Colors.brand.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.inviteTitle}>Engagement Invitation #{inv.engagementId}</Text>
                    <Text style={styles.inviteSub}>
                      Received {new Date(inv.invitedAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: Colors.status.pending + '25', borderWidth: 1, borderColor: Colors.status.pending + '50' }}>
                    <Text style={{ color: Colors.status.pending, fontSize: FontSize.xs, fontWeight: '700' }}>PENDING</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Active Tasks */}
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionLabel}>ACTIVE TASKS</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/services')}>
                <Text style={styles.seeAll}>See All →</Text>
              </TouchableOpacity>
            </View>
            {activeEngagements.length === 0
              ? <EmptyState icon="shield-off-outline" title="No active tasks" subtitle="New engagements will appear here." />
              : activeEngagements.slice(0, 3).map(e => <EngagementCard key={e.id} engagement={e} />)
            }
          </View>

          {/* Recent Findings */}
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionLabel}>RECENT FINDINGS</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/findings')}>
                <Text style={styles.seeAll}>See All →</Text>
              </TouchableOpacity>
            </View>
            {findings.length === 0
              ? <EmptyState icon="bug-outline" title="No findings yet" subtitle="Submit your first finding." />
              : findings
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .slice(0, 4)
                  .map(f => <FindingCard key={f.id} finding={f} />)
            }
          </View>

          {/* Leaderboard Teaser */}
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionLabel}>🏆 LEADERBOARD</Text>
              <TouchableOpacity onPress={() => router.push('/(screens)/leaderboard')}>
                <Text style={styles.seeAll}>Full Board →</Text>
              </TouchableOpacity>
            </View>
            {leaderboard.length === 0
              ? <EmptyState icon="trophy-outline" title="No rankings yet" />
              : (
                <View style={[styles.leaderCard, Shadow.sm]}>
                  {leaderboard.map((entry, idx) => {
                    const medals = ['🥇', '🥈', '🥉'];
                    return (
                      <View key={entry.researcherId} style={[styles.leaderRow, idx < 2 && { borderBottomWidth: 1, borderBottomColor: Colors.bg.border }]}>
                        <Text style={styles.leaderMedal}>{medals[idx]}</Text>
                        <Text style={styles.leaderName}>{entry.researcherName}</Text>
                        <View style={styles.leaderPts}>
                          <Text style={styles.leaderPtsText}>{entry.points.toLocaleString()} pts</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )
            }
          </View>

          <View style={{ height: 20 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero:      { paddingBottom: 24 },
  heroInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  greeting:  { color: Colors.text.secondary, fontSize: FontSize.sm },
  heroName:  { color: Colors.text.primary, fontSize: FontSize.xxl, fontWeight: '800', letterSpacing: -0.5 },
  bellBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.bg.card,
    borderWidth: 1, borderColor: Colors.bg.border,
    justifyContent: 'center', alignItems: 'center',
  },
  badgeDot: {
    position: 'absolute', right: -2, top: -2,
    backgroundColor: Colors.brand.primary,
    borderRadius: 10, minWidth: 18, height: 18,
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeNum:  { color: Colors.text.inverse, fontSize: 10, fontWeight: '800' },
  body:      { paddingHorizontal: Spacing.md },
  section:   { marginBottom: Spacing.lg },
  sectionRow:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionLabel: { color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1.2 },
  seeAll:    { color: Colors.brand.primary, fontSize: FontSize.sm, fontWeight: '600' },
  inviteCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.lg, borderWidth: 1,
    borderColor: Colors.brand.border,
    padding: Spacing.md, marginBottom: Spacing.sm,
  },
  inviteTitle: { color: Colors.text.primary, fontWeight: '700', fontSize: FontSize.sm },
  inviteSub:   { color: Colors.text.muted, fontSize: FontSize.xs },
  inviteBtn:   { paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full },
  inviteBtnText: { color: '#fff', fontWeight: '700', fontSize: FontSize.xs },
  leaderCard: {
    backgroundColor: Colors.bg.card, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.bg.border, overflow: 'hidden',
  },
  leaderRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, gap: 10,
  },
  leaderMedal:    { fontSize: 20 },
  leaderName:     { flex: 1, color: Colors.text.primary, fontWeight: '600', fontSize: FontSize.base },
  leaderPts:      { backgroundColor: Colors.brand.muted, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 3 },
  leaderPtsText:  { color: Colors.brand.primary, fontSize: FontSize.xs, fontWeight: '700' },
});
