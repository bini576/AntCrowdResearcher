/**
 * app/(tabs)/findings.tsx  —  My Findings (Refreshed)
 *
 * FlatList with filter chips, summary stat bar, per-finding cards
 * that deep-link to finding detail. Submit Finding bottom sheet.
 */
import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  ScrollView, RefreshControl, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useFindings }     from '../../hooks/useFindings';
import FindingCard         from '../../components/FindingCard';
import SubmitFindingSheet  from '../../components/SubmitFindingSheet';
import SubmitReportSheet   from '../../components/SubmitReportSheet';
import LoadingScreen       from '../../components/LoadingScreen';
import EmptyState          from '../../components/EmptyState';
import ErrorBanner         from '../../components/ErrorBanner';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

const FILTER_OPTIONS = [
  { label: 'All',      value: 'all' },
  { label: 'Open',     value: 'open' },
  { label: 'Triaged',  value: 'triaged' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Paid',     value: 'paid' },
  { label: 'Critical', value: 'critical' },
  { label: 'High',     value: 'high' },
  { label: 'Medium',   value: 'medium' },
  { label: 'Low',      value: 'low' },
];

export default function FindingsScreen() {
  const { findings, loading, error, refresh } = useFindings();
  const [sheetVisible,       setSheetVisible]       = useState(false);
  const [reportSheetVisible, setReportSheetVisible] = useState(false);
  const [activeFilter,       setActiveFilter]       = useState('all');

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return findings;
    return findings.filter(f =>
      f.status.toLowerCase() === activeFilter ||
      f.severity.toLowerCase() === activeFilter
    );
  }, [findings, activeFilter]);

  const totalBounty   = filtered.reduce((s, f) => s + (f.bounty || 0), 0);
  const openCount     = findings.filter(f => f.status === 'open').length;
  const resolvedCount = findings.filter(f => f.status === 'resolved').length;
  const paidCount     = findings.filter(f => f.status === 'paid').length;

  if (loading) return <LoadingScreen message="Loading findings…" />;

  const ListHeader = (
    <View>
      {error && <ErrorBanner message={error} onRetry={refresh} />}

      {/* Summary stat bar */}
      <View style={[styles.statBar, Shadow.sm]}>
        {[
          { label: 'Total',    value: findings.length,  color: Colors.text.primary },
          { label: 'Open',     value: openCount,        color: Colors.status.open },
          { label: 'Resolved', value: resolvedCount,    color: Colors.status.resolved },
          { label: 'Paid',     value: paidCount,        color: Colors.status.paid },
          { label: 'Bounties', value: `$${totalBounty}`,color: Colors.brand.primary },
        ].map((s, i, arr) => (
          <React.Fragment key={s.label}>
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
            {i < arr.length - 1 && <View style={styles.statDivider} />}
          </React.Fragment>
        ))}
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {FILTER_OPTIONS.map(opt => {
          const active = activeFilter === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setActiveFilter(opt.value)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {filtered.length === 0 && !loading && (
        <EmptyState icon="bug-outline" title="No findings match" subtitle="Try a different filter." />
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      {/* Gradient page header */}
      <LinearGradient colors={['#0a1628', '#0D1525', Colors.bg.primary]} style={styles.pageHeader}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.pageTitle}>My Findings</Text>
              <Text style={styles.pageSub}>{findings.length} total findings</Text>
            </View>
            <View style={[styles.submitBtn, { backgroundColor: Colors.bg.card, borderWidth: 1, borderColor: Colors.bg.border }]}>
              <MaterialCommunityIcons name="eye-outline" size={14} color={Colors.text.muted} />
              <Text style={[styles.submitBtnText, { color: Colors.text.muted }]}>View Only</Text>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
        ListHeaderComponent={ListHeader}
        renderItem={({ item }) => <FindingCard finding={item} />}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={Colors.brand.primary} />
        }
        showsVerticalScrollIndicator={false}
      />

      <SubmitFindingSheet visible={sheetVisible} onClose={() => setSheetVisible(false)} />
      <SubmitReportSheet visible={reportSheetVisible} onClose={() => setReportSheetVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  pageHeader: { paddingBottom: 16 },
  headerRow: {
    flexDirection: 'row', alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm,
  },
  pageTitle: { color: Colors.text.primary, fontSize: FontSize.xxl, fontWeight: '800', letterSpacing: -0.5 },
  pageSub:   { color: Colors.text.muted, fontSize: FontSize.sm, marginTop: 2 },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.brand.primary,
    borderRadius: Radius.full,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  submitBtnText: { color: Colors.text.inverse, fontWeight: '700', fontSize: FontSize.sm },

  list:       { paddingHorizontal: Spacing.md, paddingBottom: 100 },
  statBar: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: Colors.bg.card,
    borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.bg.border,
    paddingVertical: 12, paddingHorizontal: 10,
    marginVertical: Spacing.md,
  },
  statItem:    { alignItems: 'center', flex: 1 },
  statVal:     { fontSize: FontSize.lg, fontWeight: '800' },
  statLabel:   { color: Colors.text.muted, fontSize: FontSize.xs, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.bg.border },
  filterRow:   { marginBottom: Spacing.md },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: Radius.full, marginRight: 8,
    backgroundColor: Colors.bg.secondary,
    borderWidth: 1, borderColor: Colors.bg.border,
  },
  chipActive:     { backgroundColor: Colors.brand.primary, borderColor: Colors.brand.primary },
  chipText:       { color: Colors.text.secondary, fontSize: FontSize.sm, fontWeight: '600' },
  chipTextActive: { color: Colors.text.inverse },
});
