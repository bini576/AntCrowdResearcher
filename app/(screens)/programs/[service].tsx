/**
 * app/(screens)/programs/[service].tsx  —  Browse & Join Programs
 *
 * Shows available programs for a specific service (pen/bugBounty/aiRedTeam/challenge).
 * Researchers can join programs directly from this screen.
 */
import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  RefreshControl, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAllServices }          from '../../../hooks/useAllServices';
import { bugBountyApi, aiRedTeamApi, challengeApi, ServiceProgram } from '../../../services/platformApi';
import EmptyState  from '../../../components/EmptyState';
import LoadingScreen from '../../../components/LoadingScreen';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../../constants/theme';

type ServiceKey = 'pen' | 'bugBounty' | 'aiRedTeam' | 'challenge';

const SERVICE_META: Record<string, { label: string; gradient: [string, string]; color: string; icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'] }> = {
  pen:       { label: 'Penetration Testing', gradient: ['#FF4560', '#FF7043'], color: Colors.service.pentest,   icon: 'shield-search' },
  bugBounty: { label: 'Bug Bounty',          gradient: ['#FF7043', '#FFB300'], color: Colors.service.bugBounty, icon: 'bug' },
  aiRedTeam: { label: 'AI Red Team',         gradient: ['#AB47BC', '#7E57C2'], color: Colors.service.aiRedTeam, icon: 'robot' },
  challenge: { label: 'Challenge / CTF',     gradient: ['#00B8F5', '#00D4AA'], color: Colors.service.challenge, icon: 'trophy' },
};

function ProgramDetailCard({ program, color }: {
  program: ServiceProgram;
  color: string;
}) {
  const statusColor = program.status === 'approved' || program.status === 'active'
    ? Colors.status.active : program.status === 'closed' ? Colors.status.closed : Colors.status.pending;

  return (
    <View style={[styles.programCard, Shadow.sm]}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.programTitle}>{program.title}</Text>
          <View style={[styles.statusPill, { backgroundColor: statusColor + '20', borderColor: statusColor + '50' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{(program.status ?? '').toUpperCase()}</Text>
          </View>
        </View>
        {program.rewardValue > 0 && (
          <View style={[styles.rewardBadge, { backgroundColor: color + '20', borderColor: color + '40' }]}>
            <Text style={[styles.rewardText, { color }]}>{program.reward || `${program.rewardValue}`}</Text>
          </View>
        )}
      </View>

      {program.summary ? <Text style={styles.summary} numberOfLines={3}>{program.summary}</Text> : null}

      <View style={[styles.cardMeta, { marginBottom: 0 }]}>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="account-group" size={12} color={Colors.text.muted} />
          <Text style={styles.metaText}>{program.participantCount} participants</Text>
        </View>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="file-document" size={12} color={Colors.text.muted} />
          <Text style={styles.metaText}>{program.submissionCount} submissions</Text>
        </View>
      </View>
    </View>
  );
}

export default function ProgramsScreen() {
  const { service } = useLocalSearchParams<{ service: string }>();
  const { bugBountyDashboard, aiRedTeamDashboard, challengeDashboard, loading, refresh } = useAllServices();
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'available' | 'joined'>('available');

  const svcKey = (service as ServiceKey) ?? 'bugBounty';
  const meta = SERVICE_META[svcKey] ?? SERVICE_META.bugBounty;

  const { available, joined } = useMemo(() => {
    let rawAvailable: ServiceProgram[] = [];
    let rawJoined: ServiceProgram[] = [];

    if (svcKey === 'bugBounty') {
      rawAvailable = bugBountyDashboard?.availablePrograms ?? [];
      rawJoined = bugBountyDashboard?.joinedPrograms ?? [];
    } else if (svcKey === 'aiRedTeam') {
      rawAvailable = aiRedTeamDashboard?.availablePrograms ?? [];
      rawJoined = aiRedTeamDashboard?.joinedPrograms ?? [];
    } else if (svcKey === 'challenge') {
      rawAvailable = challengeDashboard?.availablePrograms ?? [];
      rawJoined = challengeDashboard?.joinedPrograms ?? [];
    }

    return { available: rawAvailable, joined: rawJoined };
  }, [svcKey, bugBountyDashboard, aiRedTeamDashboard, challengeDashboard]);

  const programs = tab === 'available' ? available : joined;

  const onRefresh = async () => { 
    setRefreshing(true); 
    await refresh(); 
    setRefreshing(false); 
  };

  if (loading[svcKey]) return <LoadingScreen message="Loading programs…" />;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      {/* Header */}
      <LinearGradient colors={[...meta.gradient, Colors.bg.primary] as any} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
            </TouchableOpacity>
            <MaterialCommunityIcons name={meta.icon} size={22} color="#fff" />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{meta.label}</Text>
              <Text style={styles.sub}>Programs</Text>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Tab */}
      {svcKey !== 'pen' && (
        <View style={styles.tabRow}>
          {(['available', 'joined'] as const).map(t => (
            <TouchableOpacity key={t} style={[styles.tabBtn, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === 'available' ? `Available (${available.length})` : `Joined (${joined.length})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <FlatList
        data={programs}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ProgramDetailCard
            program={item}
            color={meta.color}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={tab === 'available' ? 'playlist-remove' : 'shield-off-outline'}
            title={tab === 'available' ? 'No available programs' : 'No joined programs'}
            subtitle={tab === 'available' ? 'Check back soon for new programs.' : 'Browse available programs to join.'}
          />
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.brand.primary} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header:    { paddingBottom: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, gap: 10 },
  backBtn:   { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'center', alignItems: 'center' },
  title:     { color: '#fff', fontSize: FontSize.xl, fontWeight: '800' },
  sub:       { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.sm },

  tabRow:       { flexDirection: 'row', margin: Spacing.md, backgroundColor: Colors.bg.secondary, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, padding: 4 },
  tabBtn:       { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: Radius.md },
  tabActive:    { backgroundColor: Colors.bg.card },
  tabText:      { color: Colors.text.muted, fontWeight: '600', fontSize: FontSize.sm },
  tabTextActive:{ color: Colors.text.primary },

  list: { paddingHorizontal: Spacing.md, paddingBottom: 40 },
  programCard: { backgroundColor: Colors.bg.card, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.md, marginBottom: Spacing.md },
  cardHeader:  { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.sm, gap: 10 },
  programTitle:{ color: Colors.text.primary, fontWeight: '700', fontSize: FontSize.md, marginBottom: 6 },
  statusPill:  { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1, alignSelf: 'flex-start' },
  statusText:  { fontSize: 9, fontWeight: '700' },
  rewardBadge: { borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6, alignSelf: 'flex-start' },
  rewardText:  { fontWeight: '800', fontSize: FontSize.sm },
  summary:     { color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 20, marginBottom: Spacing.sm },
  cardMeta:    { flexDirection: 'row', gap: 16, marginBottom: Spacing.md },
  metaItem:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText:    { color: Colors.text.muted, fontSize: FontSize.xs },
  joinBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: Radius.md, paddingVertical: 10 },
  joinBtnText: { color: '#fff', fontWeight: '700', fontSize: FontSize.sm },
});
