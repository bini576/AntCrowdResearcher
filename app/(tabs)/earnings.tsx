/**
 * app/(tabs)/earnings.tsx  —  Unified Rewards (Refreshed)
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEarnings }    from '../../hooks/useEarnings';
import { useAllServices } from '../../hooks/useAllServices';
import SeverityBadge  from '../../components/SeverityBadge';
import LoadingScreen  from '../../components/LoadingScreen';
import EmptyState     from '../../components/EmptyState';
import ErrorBanner    from '../../components/ErrorBanner';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

function BarChart({ data }: { data: { label: string; value: number }[] }) {
  if (!data?.length) return <EmptyState icon="chart-bar" title="No payment history yet" />;
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <View style={chart.container}>
      {data.map((d, i) => (
        <View key={i} style={chart.group}>
          <Text style={chart.val}>{d.value > 0 ? `$${(d.value/1000).toFixed(1)}k` : '$0'}</Text>
          <View style={chart.barBg}>
            <LinearGradient colors={[Colors.brand.primary, Colors.brand.secondary]} style={[chart.bar, { height: Math.max((d.value / max) * 90, 4) }]} />
          </View>
          <Text style={chart.lbl}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}

function ServiceCard({ label, icon, color, gradient, earned, earnedLabel, pending, pendingLabel }: any) {
  return (
    <View style={[styles.svcCard, Shadow.sm]}>
      <LinearGradient colors={gradient} style={styles.svcIcon} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <MaterialCommunityIcons name={icon} size={16} color="#fff" />
      </LinearGradient>
      <Text style={styles.svcLabel}>{label}</Text>
      <Text style={[styles.svcVal, { color }]}>{earned}</Text>
      <Text style={styles.svcValLabel}>{earnedLabel}</Text>
      {pending !== undefined && <Text style={[styles.svcPending]}>{pending} pending</Text>}
    </View>
  );
}

export default function EarningsScreen() {
  const { summary, loading, error, refresh: refreshPen } = useEarnings();
  const { bugBountyEarnings, aiRedTeamDashboard, challengeDashboard, refresh: refreshSvc } = useAllServices();
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'overview' | 'history'>('overview');

  const onRefresh = async () => { setRefreshing(true); await Promise.all([refreshPen(), refreshSvc()]); setRefreshing(false); };

  const penTotal   = summary?.totalEarned ?? 0;
  const penPending = summary?.pendingPayouts ?? 0;
  const bbTotal    = bugBountyEarnings?.summary?.totalEarned ?? 0;
  const bbPending  = bugBountyEarnings?.summary?.pendingPayout ?? 0;
  const aiValue    = aiRedTeamDashboard?.summary?.userValue ?? 0;
  const chPoints   = challengeDashboard?.summary?.userValue ?? 0;
  const grandTotal = penTotal + bbTotal;

  const chartData = summary?.paidHistory?.slice(-6).map(p => ({
    label: p.paidAt ? new Date(p.paidAt).toLocaleDateString('en-US', { month: 'short' }) : '',
    value: p.amount || 0,
  })) ?? [];

  if (loading && !summary) return <LoadingScreen message="Loading rewards…" />;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.brand.primary} />} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Hero */}
        <LinearGradient colors={['#00D4AA', '#00B8F5']} style={styles.hero}>
          <SafeAreaView edges={['top']}>
            <View style={styles.heroInner}>
              <Text style={styles.heroLbl}>TOTAL EARNED (USD)</Text>
              <Text style={styles.heroBalance}>${grandTotal.toLocaleString()}</Text>
              <Text style={styles.heroPending}>${(penPending + bbPending).toLocaleString()} pending</Text>
              <View style={styles.heroStats}>
                {[
                  { v: aiValue.toLocaleString(),  l: 'AI Credits' },
                  { v: chPoints.toLocaleString(), l: 'CTF Points' },
                  { v: String(summary?.paidHistory?.length ?? 0), l: 'Payouts' },
                ].map((s, i, arr) => (
                  <React.Fragment key={s.l}>
                    <View style={{ alignItems: 'center', flex: 1 }}>
                      <Text style={styles.heroStatVal}>{s.v}</Text>
                      <Text style={styles.heroStatLbl}>{s.l}</Text>
                    </View>
                    {i < arr.length - 1 && <View style={{ width: 1, backgroundColor: 'rgba(255,255,255,0.2)' }} />}
                  </React.Fragment>
                ))}
              </View>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.body}>
          {error && <ErrorBanner message={error} onRetry={refreshPen} />}
          {/* Tab toggle */}
          <View style={styles.tabRow}>
            {(['overview', 'history'] as const).map(t => (
              <TouchableOpacity key={t} style={[styles.tabBtn, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
                <Text style={[styles.tabTxt, tab === t && styles.tabTxtActive]}>{t === 'overview' ? 'By Service' : 'Transactions'}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {tab === 'overview' ? (
            <>
              <Text style={styles.secLabel}>BREAKDOWN BY SERVICE</Text>
              <View style={styles.svcGrid}>
                <ServiceCard label="Pen Testing" icon="shield-search" color={Colors.service.pentest} gradient={['#FF4560','#FF7043']} earned={`$${penTotal.toLocaleString()}`} earnedLabel="Earned" pending={`$${penPending.toLocaleString()}`} pendingLabel="Pending" />
                <ServiceCard label="Bug Bounty"  icon="bug"          color={Colors.service.bugBounty} gradient={['#FF7043','#FFB300']} earned={`$${bbTotal.toLocaleString()}`}  earnedLabel="Earned" pending={`$${bbPending.toLocaleString()}`}  pendingLabel="Pending" />
                <ServiceCard label="AI Red Team" icon="robot"        color={Colors.service.aiRedTeam} gradient={['#AB47BC','#7E57C2']} earned={aiValue.toLocaleString()}          earnedLabel="Risk Credits" />
                <ServiceCard label="Challenge"   icon="trophy"       color={Colors.service.challenge} gradient={['#00B8F5','#00D4AA']} earned={chPoints.toLocaleString()}          earnedLabel="Points" />
              </View>

              <Text style={[styles.secLabel, { marginTop: Spacing.lg }]}>PAYMENT HISTORY</Text>
              <View style={[styles.chartCard, Shadow.sm]}><BarChart data={chartData} /></View>

              {(summary?.pendingFindings?.length ?? 0) > 0 && (
                <>
                  <Text style={[styles.secLabel, { marginTop: Spacing.lg }]}>PENDING BOUNTIES</Text>
                  {summary!.pendingFindings.map(f => (
                    <View key={f.id} style={[styles.pendingCard, Shadow.sm]}>
                      <View style={{ flex: 1 }}><Text style={styles.pendingTitle} numberOfLines={1}>{f.title}</Text><SeverityBadge severity={f.severity} /></View>
                      {f.bounty > 0 && <Text style={styles.pendingAmt}>${f.bounty.toLocaleString()}</Text>}
                    </View>
                  ))}
                </>
              )}
            </>
          ) : (
            <>
              <Text style={styles.secLabel}>TRANSACTION HISTORY</Text>
              {!summary?.paidHistory?.length
                ? <EmptyState icon="receipt-text-outline" title="No payments yet" subtitle="Approved findings appear here." />
                : summary.paidHistory.map((p, i) => (
                  <View key={i} style={[styles.txCard, Shadow.sm]}>
                    <View style={styles.txIcon}><MaterialCommunityIcons name="cash-check" size={18} color={Colors.status.active} /></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.txRef}>{p.reference || 'Payment'}</Text>
                      <Text style={styles.txDate}>{p.paidAt ? new Date(p.paidAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''}</Text>
                    </View>
                    <Text style={styles.txAmt}>${(p.amount ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
                  </View>
                ))
              }
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const chart = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 8, paddingTop: Spacing.sm },
  group: { flex: 1, alignItems: 'center', gap: 4 },
  val:   { fontSize: 9, color: Colors.text.muted },
  barBg: { flex: 1, width: '100%', justifyContent: 'flex-end', borderRadius: 4, overflow: 'hidden', backgroundColor: Colors.bg.muted },
  bar:   { width: '100%', borderRadius: 4 },
  lbl:   { fontSize: 9, color: Colors.text.muted },
});

const styles = StyleSheet.create({
  hero:        { paddingBottom: Spacing.md },
  heroInner:   { paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, paddingBottom: Spacing.md },
  heroLbl:     { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1.5 },
  heroBalance: { color: '#fff', fontSize: 40, fontWeight: '900', letterSpacing: -1, marginTop: 4 },
  heroPending: { color: 'rgba(255,255,255,0.65)', fontSize: FontSize.sm, marginTop: 4, marginBottom: Spacing.md },
  heroStats:   { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: Radius.lg, padding: 12 },
  heroStatVal: { color: '#fff', fontSize: FontSize.xl, fontWeight: '800' },
  heroStatLbl: { color: 'rgba(255,255,255,0.6)', fontSize: FontSize.xs, marginTop: 2 },

  body:    { paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  secLabel:{ color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1.5, marginBottom: Spacing.sm },
  tabRow:  { flexDirection: 'row', backgroundColor: Colors.bg.secondary, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, padding: 4, marginBottom: Spacing.lg },
  tabBtn:  { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: Radius.md },
  tabActive:   { backgroundColor: Colors.bg.card },
  tabTxt:      { color: Colors.text.muted, fontWeight: '600', fontSize: FontSize.sm },
  tabTxtActive:{ color: Colors.text.primary },

  svcGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  svcCard: {
    backgroundColor: Colors.bg.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border,
    padding: Spacing.md, width: '48%',
  },
  svcIcon:     { width: 30, height: 30, borderRadius: Radius.sm, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  svcLabel:    { color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', marginBottom: 6 },
  svcVal:      { fontSize: FontSize.xl, fontWeight: '800' },
  svcValLabel: { color: Colors.text.muted, fontSize: FontSize.xs, marginTop: 2 },
  svcPending:  { color: Colors.status.pending, fontSize: FontSize.xs, marginTop: 4 },

  chartCard:   { backgroundColor: Colors.bg.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.md },
  pendingCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.bg.card, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.md, marginBottom: Spacing.sm },
  pendingTitle:{ color: Colors.text.primary, fontWeight: '600', marginBottom: 4 },
  pendingAmt:  { color: Colors.status.paid, fontWeight: '800', fontSize: FontSize.lg },

  txCard:  { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.bg.card, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.md, marginBottom: Spacing.sm },
  txIcon:  { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.status.active + '20', justifyContent: 'center', alignItems: 'center' },
  txRef:   { color: Colors.text.primary, fontWeight: '600', fontSize: FontSize.base },
  txDate:  { color: Colors.text.muted, fontSize: FontSize.xs, marginTop: 2 },
  txAmt:   { color: Colors.status.active, fontWeight: '800', fontSize: FontSize.lg },
});