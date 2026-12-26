/**
 * app/(tabs)/services.tsx
 *
 * Service tracker for all 4 researcher services.
 * Refreshed design: collapsible service sections, program cards with deep-links,
 * available programs "Browse" button, per-service stats.
 */
import React, { useState } from 'react';
import {
  View, Text, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAllServices } from '../../hooks/useAllServices';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

const SERVICES = [
  { key: 'pen',       label: 'Penetration Testing', icon: 'shield-search' as const, color: Colors.service.pentest,   gradient: ['#FF4560','#FF7043'] as [string,string] },
  { key: 'bugBounty', label: 'Bug Bounty',           icon: 'bug'           as const, color: Colors.service.bugBounty, gradient: ['#FF7043','#FFB300'] as [string,string] },
  { key: 'aiRedTeam', label: 'AI Red Team',          icon: 'robot'         as const, color: Colors.service.aiRedTeam, gradient: ['#AB47BC','#7E57C2'] as [string,string] },
  { key: 'challenge', label: 'Challenge / CTF',      icon: 'trophy'        as const, color: Colors.service.challenge, gradient: ['#00B8F5','#00D4AA'] as [string,string] },
] as const;

type ServiceKey = typeof SERVICES[number]['key'];

interface ProgramCardProps {
  id: string; title: string; status: string;
  submissionCount: number; valueLabel: string; color: string;
  service: ServiceKey;
}
function ProgramCard({ id, title, status, submissionCount, valueLabel, color, service }: ProgramCardProps) {
  const statusColor = status === 'approved' || status === 'active' ? Colors.status.active
    : status === 'closed' ? Colors.status.closed : Colors.status.pending;
  return (
    <TouchableOpacity
      style={[styles.programCard, Shadow.sm]}
      activeOpacity={0.8}
      onPress={() => router.push({ pathname: '/(screens)/programs/[service]', params: { service, programId: id } })}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.programTitle} numberOfLines={2}>{title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
          <View style={[styles.statusPill, { backgroundColor: statusColor + '20', borderColor: statusColor + '50' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{status.toUpperCase()}</Text>
          </View>
          <Text style={styles.subCount}>{submissionCount} submission{submissionCount !== 1 ? 's' : ''}</Text>
        </View>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={18} color={Colors.text.muted} />
    </TouchableOpacity>
  );
}

interface ServiceSectionProps {
  serviceKey: ServiceKey;
  label: string;
  icon:  React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  color: string;
  gradient: [string, string];
  loading: boolean;
  error: string | null;
  stats: { label: string; value: string | number; color: string }[];
  programs: ProgramCardProps[];
  availableCount: number;
}

function ServiceSection({ serviceKey, label, icon, color, gradient, loading, error, stats, programs, availableCount }: ServiceSectionProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <View style={[styles.serviceCard, Shadow.sm]}>
      <TouchableOpacity style={styles.serviceHeader} onPress={() => setExpanded(p => !p)} activeOpacity={0.8}>
        <LinearGradient colors={gradient} style={styles.serviceIconGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <MaterialCommunityIcons name={icon} size={18} color="#fff" />
        </LinearGradient>
        <Text style={styles.serviceLabel}>{label}</Text>
        <MaterialCommunityIcons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.text.muted} />
      </TouchableOpacity>

      {expanded && (
        <>
          {loading ? (
            <ActivityIndicator color={color} style={{ paddingVertical: 16 }} />
          ) : error ? (
            <View style={styles.errorBox}>
              <MaterialCommunityIcons name="wifi-off" size={16} color={Colors.severity.medium} />
              <Text style={styles.errorText}>{error.includes('401') ? 'Session expired — log out and back in.' : error}</Text>
            </View>
          ) : (
            <>
              {/* Stats row */}
              <View style={styles.statsRow}>
                {stats.map(s => (
                  <View key={s.label} style={styles.statBox}>
                    <Text style={[styles.statVal, { color: s.color }]}>{s.value}</Text>
                    <Text style={styles.statLbl}>{s.label}</Text>
                  </View>
                ))}
              </View>

              {/* Joined Programs */}
              {programs.length > 0 && (
                <>
                  <Text style={styles.subheader}>JOINED PROGRAMS</Text>
                  {programs.slice(0, 3).map(p => (
                    <ProgramCard key={p.id} {...p} service={serviceKey} color={color} />
                  ))}
                </>
              )}

              {/* Browse available */}
              {availableCount > 0 && (
                <TouchableOpacity
                  style={[styles.browseBtn, { borderColor: color + '50' }]}
                  onPress={() => router.push({ pathname: '/(screens)/programs/[service]', params: { service: serviceKey } })}
                >
                  <MaterialCommunityIcons name="magnify" size={16} color={color} />
                  <Text style={[styles.browseBtnText, { color }]}>Browse {availableCount} Available Programs</Text>
                </TouchableOpacity>
              )}

              {programs.length === 0 && availableCount === 0 && (
                <Text style={styles.emptyMsg}>No programs available yet.</Text>
              )}
            </>
          )}
        </>
      )}
    </View>
  );
}

export default function Services() {
  const {
    penEngagements, penApplications, penFindings, penEarnings,
    bugBountyDashboard, bugBountyEarnings,
    aiRedTeamDashboard,
    challengeDashboard,
    loading, errors, refresh,
  } = useAllServices();

  const [refreshing, setRefreshing] = useState(false);
  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const penActive  = penEngagements.filter(e => e.status === 'active' || e.status === 'in_retest');
  const penEarned  = penFindings.reduce((s, f) => s + (f.bounty || 0), 0);

  const bb   = bugBountyDashboard;
  const ai   = aiRedTeamDashboard;
  const ch   = challengeDashboard;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.brand.primary} />}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <LinearGradient colors={['#0a1628', '#0D1525', Colors.bg.primary]} style={styles.pageHeader}>
          <SafeAreaView edges={['top']}>
            <View style={{ paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm }}>
              <Text style={styles.pageTitle}>My Services</Text>
              <Text style={styles.pageSub}>Track your work across all 4 programs</Text>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={{ paddingHorizontal: Spacing.md }}>
          {/* ── Pen Testing */}
          <ServiceSection
            serviceKey="pen"
            label="Penetration Testing"
            icon="shield-search"
            color={Colors.service.pentest}
            gradient={['#FF4560', '#FF7043']}
            loading={loading.pen}
            error={errors.pen}
            stats={[
              { label: 'Active',      value: penActive.length,       color: Colors.service.pentest },
              { label: 'Findings',    value: penFindings.length,     color: Colors.text.primary },
              { label: 'Bounties',    value: `$${penEarned}`,        color: Colors.status.active },
              { label: 'Applied',     value: penApplications.length, color: Colors.text.secondary },
            ]}
            programs={penActive.slice(0, 3).map(e => ({
              id:              String(e.id),
              title:           e.title,
              status:          e.status,
              submissionCount: penFindings.filter(f => f.jobId === e.id).length,
              valueLabel:      'USD',
            } as any))}
            availableCount={penEngagements.filter(e => e.status === 'open' || e.status === 'draft').length}
          />

          {/* ── Bug Bounty */}
          <ServiceSection
            serviceKey="bugBounty"
            label="Bug Bounty"
            icon="bug"
            color={Colors.service.bugBounty}
            gradient={['#FF7043', '#FFB300']}
            loading={loading.bugBounty}
            error={errors.bugBounty}
            stats={[
              { label: 'Joined',   value: bb?.joinedPrograms?.length ?? 0,  color: Colors.service.bugBounty },
              { label: 'Reports',  value: bb?.submissions?.length ?? 0,      color: Colors.text.primary },
              { label: 'Earned',   value: `$${bugBountyEarnings?.summary?.totalEarned ?? 0}`, color: Colors.status.active },
            ]}
            programs={(bb?.joinedPrograms ?? []).map(p => ({
              id:              p.id,
              title:           p.title,
              status:          p.status,
              submissionCount: p.submissionCount,
              valueLabel:      'USD',
            } as any))}
            availableCount={bb?.availablePrograms?.length ?? 0}
          />

          {/* ── AI Red Team */}
          <ServiceSection
            serviceKey="aiRedTeam"
            label="AI Red Team"
            icon="robot"
            color={Colors.service.aiRedTeam}
            gradient={['#AB47BC', '#7E57C2']}
            loading={loading.aiRedTeam}
            error={errors.aiRedTeam}
            stats={[
              { label: 'Joined',   value: ai?.joinedPrograms?.length ?? 0, color: Colors.service.aiRedTeam },
              { label: 'Reports',  value: ai?.submissions?.length ?? 0,     color: Colors.text.primary },
              { label: 'Value',    value: ai?.summary?.userValue ?? 0,      color: Colors.status.active },
            ]}
            programs={(ai?.joinedPrograms ?? []).map(p => ({
              id:              p.id,
              title:           p.title,
              status:          p.status,
              submissionCount: p.submissionCount,
              valueLabel:      'Risk Credits',
            } as any))}
            availableCount={ai?.availablePrograms?.length ?? 0}
          />

          {/* ── Challenge */}
          <ServiceSection
            serviceKey="challenge"
            label="Challenge / CTF"
            icon="trophy"
            color={Colors.service.challenge}
            gradient={['#00B8F5', '#00D4AA']}
            loading={loading.challenge}
            error={errors.challenge}
            stats={[
              { label: 'Joined',   value: ch?.joinedPrograms?.length ?? 0, color: Colors.service.challenge },
              { label: 'Flags',    value: ch?.submissions?.length ?? 0,     color: Colors.text.primary },
              { label: 'Points',   value: ch?.summary?.userValue ?? 0,      color: '#FFD600' },
            ]}
            programs={(ch?.joinedPrograms ?? []).map(p => ({
              id:              p.id,
              title:           p.title,
              status:          p.status,
              submissionCount: p.submissionCount,
              valueLabel:      'Points',
            } as any))}
            availableCount={ch?.availablePrograms?.length ?? 0}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pageHeader: { paddingBottom: 20 },
  pageTitle:  { color: Colors.text.primary, fontSize: FontSize.xxl, fontWeight: '800', letterSpacing: -0.5 },
  pageSub:    { color: Colors.text.muted, fontSize: FontSize.sm, marginTop: 4, marginBottom: Spacing.sm },

  serviceCard: {
    backgroundColor: Colors.bg.card, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.bg.border,
    marginBottom: Spacing.md, overflow: 'hidden',
  },
  serviceHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: Spacing.md,
  },
  serviceIconGrad: {
    width: 36, height: 36, borderRadius: Radius.md,
    justifyContent: 'center', alignItems: 'center',
  },
  serviceLabel: { flex: 1, color: Colors.text.primary, fontSize: FontSize.lg, fontWeight: '700' },

  errorBox: {
    flexDirection: 'row', gap: 8, alignItems: 'center',
    backgroundColor: Colors.severity.medium + '15',
    margin: Spacing.md, borderRadius: Radius.md,
    padding: Spacing.sm,
  },
  errorText: { color: Colors.severity.medium, fontSize: FontSize.sm, flex: 1 },

  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    borderTopWidth: 1, borderTopColor: Colors.bg.border,
    paddingVertical: Spacing.md, paddingHorizontal: Spacing.md,
  },
  statBox:  { alignItems: 'center' },
  statVal:  { fontSize: FontSize.xl, fontWeight: '800' },
  statLbl:  { color: Colors.text.muted, fontSize: FontSize.xs, marginTop: 2 },

  subheader: {
    color: Colors.text.muted, fontSize: FontSize.xs,
    fontWeight: '700', letterSpacing: 1.2,
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.xs,
  },
  programCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.bg.secondary,
    marginHorizontal: Spacing.md, marginBottom: 6,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.bg.border,
    padding: Spacing.sm,
  },
  programTitle:  { color: Colors.text.primary, fontWeight: '600', fontSize: FontSize.sm },
  statusPill:    { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1 },
  statusText:    { fontSize: 9, fontWeight: '700' },
  subCount:      { color: Colors.text.muted, fontSize: FontSize.xs },

  browseBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    margin: Spacing.md, borderWidth: 1,
    borderRadius: Radius.md, padding: Spacing.sm,
    justifyContent: 'center',
  },
  browseBtnText: { fontSize: FontSize.sm, fontWeight: '700' },
  emptyMsg:      { color: Colors.text.muted, fontSize: FontSize.sm, textAlign: 'center', padding: Spacing.md },
});
