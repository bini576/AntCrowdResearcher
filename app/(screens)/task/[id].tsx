/**
 * app/(screens)/task/[id].tsx  —  Task / Engagement Detail
 *
 * Shows full engagement details: scope, deadline, SLA countdown,
 * team info, findings for this task, and application status.
 */
import React, { useState } from 'react';
import {
  View, Text, ScrollView, RefreshControl,
  TouchableOpacity, StyleSheet,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useEngagements } from '../../../hooks/useEngagements';
import { useFindings }    from '../../../hooks/useFindings';
import SLACountdown       from '../../../components/SLACountdown';
import StatusBadge        from '../../../components/StatusBadge';
import ServiceBadge       from '../../../components/ServiceBadge';
import FindingCard        from '../../../components/FindingCard';
import EmptyState         from '../../../components/EmptyState';
import LoadingScreen      from '../../../components/LoadingScreen';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../../constants/theme';

function InfoRow({ icon, label, value }: { icon: React.ComponentProps<typeof MaterialCommunityIcons>['name']; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <MaterialCommunityIcons name={icon} size={16} color={Colors.text.muted} style={{ width: 20 }} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { engagements, loading: engLoading, refresh } = useEngagements();
  const { findings, loading: findLoading } = useFindings();
  const [refreshing, setRefreshing] = useState(false);

  const eng = engagements.find(e => e.id === Number(id));
  const taskFindings = findings.filter(f => f.jobId === Number(id));

  const onRefresh = async () => { setRefreshing(true); await refresh(); setRefreshing(false); };

  if (engLoading || findLoading) return <LoadingScreen message="Loading task details…" />;
  if (!eng) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.bg.primary, justifyContent: 'center', alignItems: 'center' }}>
        <EmptyState icon="shield-off-outline" title="Task not found" subtitle="It may have been removed or you lost access." />
        <TouchableOpacity onPress={() => router.back()} style={styles.backFallback}>
          <Text style={{ color: Colors.brand.primary, fontWeight: '700' }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const serviceGradient: [string, string] = (() => {
    const t = eng.type?.toLowerCase() ?? '';
    if (t.includes('pen'))       return ['#FF4560', '#FF7043'];
    if (t.includes('bug'))       return ['#FF7043', '#FFB300'];
    if (t.includes('ai'))        return ['#AB47BC', '#7E57C2'];
    if (t.includes('challenge')) return ['#00B8F5', '#00D4AA'];
    return ['#00D4AA', '#00B8F5'];
  })();

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.brand.primary} />}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        {/* Gradient header */}
        <LinearGradient colors={[...serviceGradient, Colors.bg.primary] as any} style={styles.hero}>
          <SafeAreaView edges={['top']}>
            <View style={styles.heroTop}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
              </TouchableOpacity>
              <View style={styles.heroBadges}>
                <StatusBadge status={eng.status} />
                <ServiceBadge type={eng.type} size="sm" />
              </View>
            </View>
            <Text style={styles.heroTitle}>{eng.title}</Text>
            <Text style={styles.heroSub}>{eng.target}</Text>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.body}>
          {/* SLA Countdown */}
          {eng.deadline && (
            <View style={{ marginBottom: Spacing.lg }}>
              <Text style={styles.secLabel}>DEADLINE COUNTDOWN</Text>
              <SLACountdown deadline={eng.deadline} />
            </View>
          )}

          {/* Key details */}
          <Text style={styles.secLabel}>ENGAGEMENT DETAILS</Text>
          <View style={[styles.card, Shadow.sm]}>
            <InfoRow icon="pound" label="Engagement ID" value={String(eng.id)} />
            <InfoRow icon="shape" label="Type" value={eng.type ?? '—'} />
            <InfoRow icon="eye" label="Mode" value={eng.mode ?? '—'} />
            <InfoRow icon="account-group" label="Tester Pool" value={eng.testerPool ?? '—'} />
            <InfoRow icon="currency-usd" label="Budget" value={`$${(eng.budget ?? 0).toLocaleString()}`} />
            {eng.triageSlaHours && <InfoRow icon="timer" label="Triage SLA" value={`${eng.triageSlaHours}h`} />}
            {eng.deadline && <InfoRow icon="calendar" label="Deadline" value={new Date(eng.deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} />}
            <InfoRow icon="account-check" label="Applicants" value={`${eng.applicants ?? 0} applied · ${eng.approved ?? 0} approved`} />
          </View>

          {/* Scope */}
          {eng.scope && (
            <>
              <Text style={styles.secLabel}>IN SCOPE</Text>
              <View style={[styles.scopeCard, { borderColor: Colors.status.active + '40' }]}>
                <Text style={styles.scopeText}>{eng.scope}</Text>
              </View>
            </>
          )}
          {eng.outOfScope && (
            <>
              <Text style={styles.secLabel}>OUT OF SCOPE</Text>
              <View style={[styles.scopeCard, { borderColor: Colors.severity.critical + '40' }]}>
                <Text style={[styles.scopeText, { color: Colors.text.secondary }]}>{eng.outOfScope}</Text>
              </View>
            </>
          )}

          {/* Findings for this task */}
          <View style={styles.secRow}>
            <Text style={styles.secLabel}>FINDINGS ({taskFindings.length})</Text>
          </View>
          {taskFindings.length === 0
            ? <EmptyState icon="bug-outline" title="No findings yet" subtitle="Submit your first finding for this task." />
            : taskFindings.map(f => <FindingCard key={f.id} finding={f} />)
          }
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero:      { paddingBottom: Spacing.lg },
  heroTop:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, marginBottom: Spacing.sm },
  backBtn:   { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'center', alignItems: 'center' },
  heroBadges:{ flexDirection: 'row', gap: 6 },
  heroTitle: { color: '#fff', fontSize: FontSize.xxl, fontWeight: '800', paddingHorizontal: Spacing.lg, lineHeight: 30 },
  heroSub:   { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.sm, paddingHorizontal: Spacing.lg, marginTop: 4 },

  body:       { paddingHorizontal: Spacing.md },
  secLabel:   { color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1.5, marginBottom: Spacing.sm, marginTop: Spacing.md },
  secRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card:       { backgroundColor: Colors.bg.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, paddingVertical: Spacing.sm, marginBottom: Spacing.sm },
  infoRow:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 8, gap: 8, borderBottomWidth: 1, borderBottomColor: Colors.bg.border },
  infoLabel:  { color: Colors.text.muted, fontSize: FontSize.sm, flex: 1 },
  infoValue:  { color: Colors.text.primary, fontSize: FontSize.sm, fontWeight: '600', textAlign: 'right', maxWidth: '55%' },
  scopeCard:  { backgroundColor: Colors.bg.card, borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm },
  scopeText:  { color: Colors.text.primary, fontSize: FontSize.sm, lineHeight: 20 },
  backFallback: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 10, backgroundColor: Colors.brand.muted, borderRadius: Radius.full },
});
