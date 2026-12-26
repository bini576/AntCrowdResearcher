/**
 * app/(screens)/ctf-progress.tsx  —  CTF / Challenge Progress
 *
 * Shows the researcher's challenge progress:
 *   - Points earned, rank, challenges solved
 *   - Per-challenge status list (solved / unsolved)
 *   - Submit flag shortcut
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  RefreshControl, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { challengeApi } from '../../services/platformApi';
import SubmitReportSheet from '../../components/SubmitReportSheet';
import LoadingScreen     from '../../components/LoadingScreen';
import EmptyState        from '../../components/EmptyState';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

interface CTFChallenge {
  id:         string;
  title:      string;
  category:   string;
  points:     number;
  solved:     boolean;
  solvedAt?:  string;
  attempts:   number;
  difficulty: 'easy' | 'medium' | 'hard' | 'insane';
}

const DIFF_COLORS: Record<string, string> = {
  easy:   Colors.severity.low,
  medium: Colors.severity.medium,
  hard:   Colors.severity.high,
  insane: Colors.severity.critical,
};

function ChallengeRow({ item }: { item: CTFChallenge }) {
  const color = DIFF_COLORS[item.difficulty] ?? Colors.text.muted;
  return (
    <View style={[styles.row, item.solved && styles.rowSolved]}>
      <View style={[styles.rowIcon, { backgroundColor: item.solved ? Colors.status.active + '20' : Colors.bg.muted }]}>
        <MaterialCommunityIcons
          name={item.solved ? 'flag-checkered' : 'flag-outline'}
          size={18}
          color={item.solved ? Colors.status.active : Colors.text.muted}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, item.solved && { color: Colors.status.active }]}>
          {item.title}
        </Text>
        <View style={styles.rowMeta}>
          <Text style={styles.rowCategory}>{item.category}</Text>
          <View style={[styles.diffPill, { backgroundColor: color + '20', borderColor: color + '50' }]}>
            <Text style={[styles.diffText, { color }]}>{item.difficulty.toUpperCase()}</Text>
          </View>
        </View>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.rowPts, { color: item.solved ? Colors.service.challenge : Colors.text.muted }]}>
          {item.solved ? '+' : ''}{item.points} pts
        </Text>
        {item.solved && item.solvedAt && (
          <Text style={styles.solvedAt}>
            {new Date(item.solvedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </Text>
        )}
        {!item.solved && item.attempts > 0 && (
          <Text style={styles.attempts}>{item.attempts} tries</Text>
        )}
      </View>
    </View>
  );
}

export default function CTFProgressScreen() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<CTFChallenge[]>([]);
  const [stats, setStats]       = useState({ totalPoints: 0, rank: 0, solved: 0, total: 0 });
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [filter, setFilter] = useState<'all' | 'solved' | 'unsolved'>('all');

  const fetchProgress = async () => {
    try {
      const handle = (user as any)?.handle || user?.email || '';
      const res = await challengeApi.ctfProgress(handle);
      const data = res.data;
      setProgress(data.challenges ?? []);
      setStats({
        totalPoints: data.totalPoints ?? 0,
        rank:        data.rank ?? 0,
        solved:      (data.challenges ?? []).filter((c: CTFChallenge) => c.solved).length,
        total:       (data.challenges ?? []).length,
      });
    } catch {}
    finally { setLoading(false); }
  };

  const onRefresh = async () => { setRefreshing(true); await fetchProgress(); setRefreshing(false); };
  useEffect(() => { fetchProgress(); }, []);

  const filtered = progress.filter(c => {
    if (filter === 'solved')   return c.solved;
    if (filter === 'unsolved') return !c.solved;
    return true;
  });

  if (loading) return <LoadingScreen message="Loading CTF progress…" />;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      <LinearGradient colors={['#00B8F5', '#00D4AA', Colors.bg.primary]} style={styles.hero}>
        <SafeAreaView edges={['top']}>
          <View style={styles.heroTop}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
            </TouchableOpacity>
            <MaterialCommunityIcons name="trophy" size={22} color="#fff" />
            <Text style={styles.heroTitle}>CTF Progress</Text>
          </View>
          {/* Stats band */}
          <View style={styles.statsBand}>
            {[
              { label: 'Points',   value: stats.totalPoints.toLocaleString(), color: '#FFD600' },
              { label: 'Rank',     value: stats.rank > 0 ? `#${stats.rank}` : '—',   color: '#fff' },
              { label: 'Solved',   value: `${stats.solved}/${stats.total}`,   color: Colors.status.active },
              { label: 'Progress', value: stats.total > 0 ? `${Math.round((stats.solved / stats.total) * 100)}%` : '0%', color: Colors.brand.primary },
            ].map((st, i, arr) => (
              <React.Fragment key={st.label}>
                <View style={{ alignItems: 'center', flex: 1 }}>
                  <Text style={[styles.statVal, { color: st.color }]}>{st.value}</Text>
                  <Text style={styles.statLbl}>{st.label}</Text>
                </View>
                {i < arr.length - 1 && <View style={styles.statDiv} />}
              </React.Fragment>
            ))}
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Progress bar */}
      {stats.total > 0 && (
        <View style={styles.progressWrap}>
          <View style={styles.progressBar}>
            <LinearGradient
              colors={['#00B8F5', '#00D4AA']}
              style={[styles.progressFill, { width: `${(stats.solved / stats.total) * 100}%` as any }]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            />
          </View>
        </View>
      )}

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {(['all', 'solved', 'unsolved'] as const).map(f => (
          <TouchableOpacity key={f} style={[styles.chip, filter === f && styles.chipActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.chipTxt, filter === f && styles.chipTxtActive]}>
              {f === 'all' ? `All (${progress.length})` : f === 'solved' ? `✅ Solved (${stats.solved})` : `⬜ Unsolved (${stats.total - stats.solved})`}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={[styles.chip, { backgroundColor: Colors.service.challenge + '20', borderColor: Colors.service.challenge + '50' }]} onPress={() => setSheetVisible(true)}>
          <MaterialCommunityIcons name="flag-plus" size={14} color={Colors.service.challenge} />
          <Text style={[styles.chipTxt, { color: Colors.service.challenge }]}>Submit Flag</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <ChallengeRow item={item} />}
        ListEmptyComponent={
          <EmptyState
            icon={filter === 'solved' ? 'flag-checkered' : 'flag-outline'}
            title={filter === 'solved' ? 'No solved challenges yet' : 'All challenges solved!'}
            subtitle={filter === 'unsolved' ? 'Amazing work! 🎉' : 'Keep working through the challenges.'}
          />
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.brand.primary} />}
        showsVerticalScrollIndicator={false}
      />

      <SubmitReportSheet visible={sheetVisible} onClose={() => setSheetVisible(false)} defaultService="challenge" />
    </View>
  );
}

const styles = StyleSheet.create({
  hero:      { paddingBottom: Spacing.md },
  heroTop:   { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, gap: 10, marginBottom: Spacing.md },
  backBtn:   { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.2)', justifyContent: 'center', alignItems: 'center' },
  heroTitle: { color: '#fff', fontSize: FontSize.xxl, fontWeight: '800' },

  statsBand: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.2)', marginHorizontal: Spacing.lg, borderRadius: Radius.lg, padding: 12, marginBottom: Spacing.sm },
  statVal:   { fontSize: FontSize.xl, fontWeight: '900' },
  statLbl:   { color: 'rgba(255,255,255,0.65)', fontSize: FontSize.xs, marginTop: 2 },
  statDiv:   { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 4 },

  progressWrap: { paddingHorizontal: Spacing.md, marginBottom: Spacing.xs },
  progressBar:  { height: 6, backgroundColor: Colors.bg.muted, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },

  filterRow: { flexDirection: 'row', paddingHorizontal: Spacing.md, gap: 6, marginBottom: Spacing.sm, flexWrap: 'wrap' },
  chip:       { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border },
  chipActive: { backgroundColor: Colors.brand.primary, borderColor: Colors.brand.primary },
  chipTxt:    { color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '600' },
  chipTxtActive: { color: '#fff' },

  list: { paddingHorizontal: Spacing.md, paddingBottom: 40 },
  row:  { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.bg.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.md, marginBottom: Spacing.sm },
  rowSolved: { borderColor: Colors.status.active + '50', backgroundColor: Colors.status.active + '08' },
  rowIcon:   { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  rowTitle:  { color: Colors.text.primary, fontWeight: '700', fontSize: FontSize.base, marginBottom: 4 },
  rowMeta:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowCategory:{ color: Colors.text.muted, fontSize: FontSize.xs },
  rowPts:    { fontWeight: '800', fontSize: FontSize.base },
  solvedAt:  { color: Colors.text.muted, fontSize: FontSize.xs, marginTop: 2 },
  attempts:  { color: Colors.text.muted, fontSize: FontSize.xs, marginTop: 2 },
  diffPill:  { paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1 },
  diffText:  { fontSize: 9, fontWeight: '800' },
});
