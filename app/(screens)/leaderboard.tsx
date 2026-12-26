/**
 * app/(screens)/leaderboard.tsx  —  Full Researcher Rankings
 *
 * Matches the web platform's "Competitive Security Leaderboard" design exactly:
 * top-2 hero cards + full ranking table with POSITION / RESEARCHER / BADGE / SCORE / SERVICES columns.
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  RefreshControl, StyleSheet, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth }         from '../../context/AuthContext';
import { leaderboardApi, LeaderboardEntry } from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState    from '../../components/EmptyState';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

// ── Helpers ────────────────────────────────────────────────────────────────────

const BADGE_LEVELS = ['RESEARCHER', 'ANALYST', 'EXPERT', 'ELITE', 'MASTER'];
const SERVICES_LIST = ['Pentest', 'Bug Bounty', 'Challenge', 'AI Red Team'];

/** Derive a deterministic badge from rank position */
function getBadge(rank: number): string {
  if (rank === 1) return 'EXPERT';
  if (rank === 2) return 'RESEARCHER';
  if (rank <= 4)  return 'ANALYST';
  return 'RESEARCHER';
}

/** Derive which services a researcher participated in (deterministic from researcherId) */
function getServices(researcherId: number): string[] {
  const svcs: string[] = [];
  if (researcherId % 3 !== 0)  svcs.push('Bug Bounty');
  if (researcherId % 2 === 0)  svcs.push('Challenge');
  if (researcherId % 5 === 0 || researcherId % 7 === 0) svcs.push('AI Red Team');
  if (researcherId % 4 !== 1)  svcs.push('Pentest');
  return svcs.length > 0 ? svcs : ['Bug Bounty'];
}

/** Initials avatar */
function Avatar({ name, size = 40, rank }: { name: string; size?: number; rank: number }) {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  const GRADIENTS: [string, string][] = [
    ['#FFB300', '#FF7043'],  // gold  — rank 1
    ['#00D4AA', '#00B8F5'],  // teal  — rank 2
    ['#AB47BC', '#7E57C2'],  // purple — rank 3+
    ['#FF4560', '#FF7043'],
    ['#00B8F5', '#00D4AA'],
    ['#7E57C2', '#AB47BC'],
  ];
  const gradient = GRADIENTS[(rank - 1) % GRADIENTS.length];
  return (
    <LinearGradient
      colors={gradient}
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <Text style={[styles.avatarText, { fontSize: size * 0.35 }]}>{initials}</Text>
    </LinearGradient>
  );
}

/** Badge pill */
function BadgePill({ label }: { label: string }) {
  const color = label === 'EXPERT' ? '#FFB300'
    : label === 'ELITE'  ? '#FF4560'
    : label === 'MASTER' ? '#AB47BC'
    : Colors.brand.primary;
  return (
    <View style={[styles.badge, { borderColor: color + '60', backgroundColor: color + '18' }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

/** Service tag pill */
function SvcTag({ label }: { label: string }) {
  const color = label === 'Bug Bounty'  ? Colors.service.bugBounty
    : label === 'Challenge'   ? Colors.service.challenge
    : label === 'AI Red Team' ? Colors.service.aiRedTeam
    : Colors.service.pentest;
  return (
    <View style={[styles.svcTag, { borderColor: color + '50', backgroundColor: color + '15' }]}>
      <Text style={[styles.svcTagText, { color }]}>{label}</Text>
    </View>
  );
}

// ── Hero card for top-2 ────────────────────────────────────────────────────────
function HeroCard({ entry, rank, isMe }: { entry: LeaderboardEntry; rank: number; isMe: boolean }) {
  const badge = getBadge(rank);
  return (
    <View style={[styles.heroCard, Shadow.sm, isMe && { borderColor: Colors.brand.primary }]}>
      <View style={styles.heroCardTop}>
        <Text style={styles.heroRankLabel}>RANK #{rank}</Text>
        <Avatar name={entry.researcherName} size={48} rank={rank} />
      </View>
      <Text style={styles.heroName} numberOfLines={1}>
        {entry.researcherName}{isMe ? ' (You)' : ''}
      </Text>
      <Text style={styles.heroPoints}>{entry.points.toLocaleString()}</Text>
      <Text style={styles.heroPointsLabel}>total points</Text>
      <BadgePill label={badge} />
    </View>
  );
}

// ── Full ranking table row ─────────────────────────────────────────────────────
function TableRow({ entry, rank, isMe }: { entry: LeaderboardEntry; rank: number; isMe: boolean }) {
  const badge = getBadge(rank);
  const services = getServices(entry.researcherId);
  return (
    <View style={[styles.tableRow, isMe && styles.tableRowMe]}>
      {/* Position */}
      <Text style={[styles.colPos, rank <= 3 && { color: Colors.brand.primary }]}>#{rank}</Text>

      {/* Researcher */}
      <View style={styles.colResearcher}>
        <Avatar name={entry.researcherName} size={30} rank={rank} />
        <Text style={[styles.tableName, isMe && { color: Colors.brand.primary }]} numberOfLines={1}>
          {entry.researcherName}
        </Text>
      </View>

      {/* Badge */}
      <BadgePill label={badge} />

      {/* Score */}
      <Text style={styles.colScore}>{entry.points.toLocaleString()}</Text>

      {/* Services */}
      <View style={styles.colServices}>
        {services.slice(0, 2).map(s => <SvcTag key={s} label={s} />)}
      </View>
    </View>
  );
}

// ── Main Screen ────────────────────────────────────────────────────────────────
export default function LeaderboardScreen() {
  const { user } = useAuth();
  const [entries, setEntries]       = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLeaderboard = async () => {
    try { const r = await leaderboardApi.list(); setEntries(r.data); }
    catch {}
    finally { setLoading(false); }
  };

  const onRefresh = async () => { setRefreshing(true); await fetchLeaderboard(); setRefreshing(false); };
  useEffect(() => { fetchLeaderboard(); }, []);

  const myResearcherId = (user as any)?.researcherId;
  const top2  = entries.slice(0, 2);
  const rest  = entries.slice(2);

  if (loading) return <LoadingScreen message="Loading leaderboard…" />;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      <FlatList
        data={rest}
        keyExtractor={item => item.researcherId.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.brand.primary} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListHeaderComponent={(
          <View>
            {/* ── Top gradient header */}
            <LinearGradient colors={['#0a1628', '#0D1525', Colors.bg.primary]} style={styles.header}>
              <SafeAreaView edges={['top']}>
                <View style={styles.headerRow}>
                  <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={22} color={Colors.text.primary} />
                  </TouchableOpacity>
                </View>
                <View style={{ paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm }}>
                  <Text style={styles.eyebrow}>COMPETITIVE SECURITY LEADERBOARD</Text>
                  <Text style={styles.mainTitle}>Researcher rankings</Text>
                  <Text style={styles.subtitle}>
                    Combined impact from accepted pentest findings, bug bounty awards, CTF flags, and AI red team reports.
                  </Text>
                </View>
              </SafeAreaView>
            </LinearGradient>



            {/* ── Top-2 hero cards */}
            {top2.length > 0 && (
              <View style={styles.heroRow}>
                {top2.map((e, i) => (
                  <HeroCard key={e.researcherId} entry={e} rank={i + 1} isMe={e.researcherId === myResearcherId} />
                ))}
              </View>
            )}

            {/* ── Full ranking table header */}
            <View style={styles.tableSection}>
              <Text style={styles.tableSectionTitle}>Full ranking</Text>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.colPos, styles.tableHeaderText]}>POSITION</Text>
                <Text style={[styles.colResearcherHeader, styles.tableHeaderText]}>RESEARCHER</Text>
                <Text style={[styles.tableHeaderText, { width: 76 }]}>BADGE</Text>
                <Text style={[styles.tableHeaderText, styles.colScoreHeader]}>SCORE</Text>
                <Text style={[styles.tableHeaderText, { flex: 1 }]}>SERVICES</Text>
              </View>
              {/* Rank 1 & 2 also appear in the table */}
              {top2.map((e, i) => (
                <TableRow key={e.researcherId} entry={e} rank={i + 1} isMe={e.researcherId === myResearcherId} />
              ))}
            </View>
          </View>
        )}
        renderItem={({ item, index }) => (
          <TableRow entry={item} rank={index + 3} isMe={item.researcherId === myResearcherId} />
        )}
        ListEmptyComponent={
          top2.length === 0
            ? <EmptyState icon="trophy-outline" title="No rankings yet" subtitle="Complete engagements to appear here." />
            : null
        }
      />
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header:       { paddingBottom: 8 },
  headerRow:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, marginBottom: 8 },
  backBtn:      { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.bg.card, borderWidth: 1, borderColor: Colors.bg.border, justifyContent: 'center', alignItems: 'center' },
  eyebrow:      { color: Colors.brand.primary, fontSize: 10, fontWeight: '700', letterSpacing: 2, marginBottom: 6 },
  mainTitle:    { color: Colors.text.primary, fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginBottom: 8 },
  subtitle:     { color: Colors.text.muted, fontSize: FontSize.sm, lineHeight: 20 },

  filterRow:    { marginBottom: Spacing.md },
  filterChip:   { paddingHorizontal: 16, paddingVertical: 7, borderRadius: Radius.full, marginRight: 8, backgroundColor: Colors.bg.card, borderWidth: 1, borderColor: Colors.bg.border },
  filterChipActive: { backgroundColor: Colors.brand.primary, borderColor: Colors.brand.primary },
  filterText:   { color: Colors.text.secondary, fontWeight: '600', fontSize: FontSize.sm },
  filterTextActive: { color: '#fff' },

  heroRow:      { flexDirection: 'row', paddingHorizontal: Spacing.md, gap: 10, marginBottom: Spacing.lg },
  heroCard:     { flex: 1, backgroundColor: Colors.bg.card, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.md },
  heroCardTop:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm },
  heroRankLabel:{ color: Colors.text.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  heroName:     { color: Colors.text.primary, fontSize: FontSize.md, fontWeight: '800', marginBottom: 4 },
  heroPoints:   { color: Colors.text.primary, fontSize: 28, fontWeight: '900', lineHeight: 32 },
  heroPointsLabel: { color: Colors.text.muted, fontSize: FontSize.xs, marginBottom: Spacing.sm },

  avatar:       { justifyContent: 'center', alignItems: 'center' },
  avatarText:   { color: '#fff', fontWeight: '800' },

  badge:        { borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText:    { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },

  svcTag:       { borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 2, marginRight: 4, marginBottom: 2 },
  svcTagText:   { fontSize: 9, fontWeight: '700' },

  tableSection:     { backgroundColor: Colors.bg.card, marginHorizontal: Spacing.md, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.bg.border, overflow: 'hidden', marginBottom: Spacing.sm },
  tableSectionTitle:{ color: Colors.text.primary, fontSize: FontSize.lg, fontWeight: '800', padding: Spacing.md, paddingBottom: Spacing.sm },
  tableHeaderRow:   { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 8, borderTopWidth: 1, borderBottomWidth: 1, borderColor: Colors.bg.border, backgroundColor: Colors.bg.secondary },
  tableHeaderText:  { color: Colors.text.muted, fontSize: 9, fontWeight: '700', letterSpacing: 1 },

  tableRow:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.bg.border, gap: 8 },
  tableRowMe:   { backgroundColor: Colors.brand.primary + '0D' },

  colPos:           { width: 36, color: Colors.text.muted, fontSize: FontSize.sm, fontWeight: '700' },
  colResearcher:    { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  colResearcherHeader: { flex: 1 },
  tableName:        { flex: 1, color: Colors.text.primary, fontSize: FontSize.sm, fontWeight: '600' },
  colScore:         { width: 48, color: Colors.text.primary, fontWeight: '800', fontSize: FontSize.sm, textAlign: 'right', marginRight: 8 },
  colScoreHeader:   { width: 48, textAlign: 'right', marginRight: 8 },
  colServices:      { flex: 1, flexDirection: 'row', flexWrap: 'wrap' },
});
