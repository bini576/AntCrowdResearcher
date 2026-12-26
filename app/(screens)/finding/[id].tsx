/**
 * app/(screens)/finding/[id].tsx  —  Finding Detail
 *
 * Full finding details: severity, status timeline, CVSS/CWE, PoC,
 * remediation, bounty amount, reviewer comment.
 */
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useFindings }    from '../../../hooks/useFindings';
import StatusTimeline, { TimelineStep } from '../../../components/StatusTimeline';
import SeverityBadge      from '../../../components/SeverityBadge';
import StatusBadge        from '../../../components/StatusBadge';
import EmptyState         from '../../../components/EmptyState';
import LoadingScreen      from '../../../components/LoadingScreen';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../../constants/theme';

function buildTimeline(f: {
  status: string; createdAt: string;
  slaBreached?: boolean; slaDueAt?: string;
  bounty?: number; paymentReference?: string;
  reviewComment?: string;
}): TimelineStep[] {
  const s = f.status?.toLowerCase();
  const isDone  = (step: string) => {
    const order = ['open', 'triaged', 'resolved', 'paid'];
    return order.indexOf(s) >= order.indexOf(step);
  };
  return [
    { label: 'Submitted',  icon: 'upload',        done: true,               date: f.createdAt,  color: Colors.brand.primary },
    { label: 'Triaged',    icon: 'list-status',   done: isDone('triaged'),   active: s === 'triaged',  color: Colors.status.triaged },
    { label: 'Reviewed',   icon: 'check-circle',  done: isDone('resolved'),  active: s === 'resolved', color: Colors.status.resolved },
    { label: 'Paid',       icon: 'wallet',        done: isDone('paid'),      active: s === 'paid',     color: Colors.status.paid },
  ];
}

function DetailBlock({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null;
  return (
    <View style={styles.detailBlock}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export default function FindingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { findings, loading } = useFindings();

  const f = findings.find(x => x.id === Number(id));

  if (loading) return <LoadingScreen message="Loading finding…" />;
  if (!f) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.bg.primary, justifyContent: 'center', alignItems: 'center' }}>
        <EmptyState icon="bug-outline" title="Finding not found" />
        <TouchableOpacity onPress={() => router.back()} style={styles.backFallback}>
          <Text style={{ color: Colors.brand.primary, fontWeight: '700' }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const sevColor: Record<string, string> = {
    critical: Colors.severity.critical, high: Colors.severity.high,
    medium: Colors.severity.medium, low: Colors.severity.low, informational: Colors.severity.informational,
  };
  const color = sevColor[f.severity?.toLowerCase()] ?? Colors.text.muted;
  const gradient: [string, string] = [color, Colors.bg.secondary];

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Header */}
        <LinearGradient colors={[color + '55', Colors.bg.primary]} style={styles.hero}>
          <SafeAreaView edges={['top']}>
            <View style={styles.heroTop}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
              </TouchableOpacity>
              <View style={styles.heroBadges}>
                <SeverityBadge severity={f.severity} />
                <StatusBadge  status={f.status} />
              </View>
            </View>
            <Text style={styles.heroTitle}>{f.title}</Text>
            {f.jobTitle && <Text style={styles.heroSub}>📁 {f.jobTitle}</Text>}
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.body}>
          {/* Bounty if paid */}
          {(f.bounty ?? 0) > 0 && (
            <View style={[styles.bountyCard, Shadow.sm]}>
              <MaterialCommunityIcons name="wallet" size={24} color={Colors.status.paid} />
              <View>
                <Text style={styles.bountyLabel}>BOUNTY AWARDED</Text>
                <Text style={styles.bountyAmt}>${f.bounty.toLocaleString()}</Text>
              </View>
              {f.paymentReference && <Text style={styles.bountyRef}>Ref: {f.paymentReference}</Text>}
            </View>
          )}

          {/* SLA breach warning */}
          {f.slaBreached && (
            <View style={styles.slaBreach}>
              <MaterialCommunityIcons name="alert" size={16} color={Colors.severity.critical} />
              <Text style={styles.slaBreachText}>SLA Breached — response exceeded triage window</Text>
            </View>
          )}

          {/* Status Timeline */}
          <Text style={styles.secLabel}>STATUS TIMELINE</Text>
          <View style={[styles.card, Shadow.sm, { padding: Spacing.md }]}>
            <StatusTimeline steps={buildTimeline(f)} />
          </View>

          {/* Technical details */}
          <Text style={styles.secLabel}>TECHNICAL DETAILS</Text>
          <View style={[styles.card, Shadow.sm]}>
            <DetailBlock label="CVSS Score" value={f.cvss} />
            <DetailBlock label="CWE" value={f.cwe} />
            <DetailBlock label="Asset Path" value={f.assetPath} />
          </View>

          {/* PoC */}
          {f.poc && (
            <>
              <Text style={styles.secLabel}>PROOF OF CONCEPT</Text>
              <View style={[styles.codeCard, Shadow.sm]}>
                <Text style={styles.codeText}>{f.poc}</Text>
              </View>
            </>
          )}

          {/* Remediation */}
          {f.remediation && (
            <>
              <Text style={styles.secLabel}>REMEDIATION</Text>
              <View style={[styles.card, { padding: Spacing.md }, Shadow.sm]}>
                <Text style={styles.bodyText}>{f.remediation}</Text>
              </View>
            </>
          )}

          {/* Reviewer comment */}
          {f.reviewComment && (
            <>
              <Text style={styles.secLabel}>REVIEWER COMMENT</Text>
              <View style={[styles.card, { padding: Spacing.md, borderColor: Colors.brand.border }, Shadow.sm]}>
                <Text style={styles.bodyText}>{f.reviewComment}</Text>
              </View>
            </>
          )}

          {/* Evidence URL */}
          {f.evidenceUrl && (
            <TouchableOpacity style={styles.evidenceBtn} onPress={() => Linking.openURL(f.evidenceUrl)}>
              <MaterialCommunityIcons name="link" size={16} color={Colors.brand.primary} />
              <Text style={styles.evidenceBtnText}>View Evidence</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero:       { paddingBottom: Spacing.lg },
  heroTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, marginBottom: Spacing.sm },
  backBtn:    { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  heroBadges: { flexDirection: 'row', gap: 6 },
  heroTitle:  { color: Colors.text.primary, fontSize: FontSize.xxl, fontWeight: '800', paddingHorizontal: Spacing.lg },
  heroSub:    { color: Colors.text.muted, fontSize: FontSize.sm, paddingHorizontal: Spacing.lg, marginTop: 4 },

  body:     { paddingHorizontal: Spacing.md },
  secLabel: { color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1.5, marginBottom: Spacing.sm, marginTop: Spacing.md },
  card:     { backgroundColor: Colors.bg.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, overflow: 'hidden', marginBottom: Spacing.xs },
  bodyText: { color: Colors.text.primary, fontSize: FontSize.base, lineHeight: 22 },

  bountyCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: Colors.status.paid + '15', borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.status.paid + '40', padding: Spacing.md, marginBottom: Spacing.sm },
  bountyLabel:{ color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 1 },
  bountyAmt:  { color: Colors.status.paid, fontSize: FontSize.xxl, fontWeight: '900' },
  bountyRef:  { flex: 1, color: Colors.text.muted, fontSize: FontSize.xs, textAlign: 'right' },

  slaBreach:     { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.severity.critical + '15', borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.severity.critical + '40', padding: Spacing.sm, marginBottom: Spacing.sm },
  slaBreachText: { color: Colors.severity.critical, fontSize: FontSize.sm, flex: 1 },

  detailBlock: { paddingHorizontal: Spacing.md, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.bg.border },
  detailLabel: { color: Colors.text.muted, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 0.8 },
  detailValue: { color: Colors.text.primary, fontSize: FontSize.base, fontWeight: '600', marginTop: 2 },

  codeCard:   { backgroundColor: '#0a1220', borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.md, marginBottom: Spacing.xs },
  codeText:   { color: '#7DD3FC', fontSize: FontSize.sm, fontFamily: 'monospace', lineHeight: 20 },

  evidenceBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.brand.muted, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.brand.border, padding: Spacing.md, marginTop: Spacing.sm },
  evidenceBtnText: { color: Colors.brand.primary, fontWeight: '700', fontSize: FontSize.base },
  backFallback:    { marginTop: 20, paddingHorizontal: 24, paddingVertical: 10, backgroundColor: Colors.brand.muted, borderRadius: Radius.full },
});
