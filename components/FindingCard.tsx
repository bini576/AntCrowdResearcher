/**
 * FindingCard.tsx  (refreshed)
 * Card for a single finding with deep-link to detail screen.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../constants/theme';
import { Finding } from '../services/api';
import SeverityBadge from './SeverityBadge';
import StatusBadge from './StatusBadge';

interface Props { finding: Finding }

export default function FindingCard({ finding: f }: Props) {
  const hasBounty = (f.bounty ?? 0) > 0;
  return (
    <TouchableOpacity
      style={[styles.card, Shadow.sm]}
      activeOpacity={0.75}
      onPress={() => router.push({ pathname: '/(screens)/finding/[id]', params: { id: f.id } })}
    >
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={2}>{f.title}</Text>
          <View style={styles.badges}>
            <SeverityBadge severity={f.severity} />
            <StatusBadge   status={f.status} />
          </View>
        </View>
        {hasBounty && (
          <View style={styles.bountyBadge}>
            <Text style={styles.bountyText}>${f.bounty}</Text>
          </View>
        )}
      </View>

      <View style={styles.meta}>
        {f.jobTitle ? (
          <Text style={styles.metaText} numberOfLines={1}>📁 {f.jobTitle}</Text>
        ) : null}
        <Text style={styles.metaText}>
          {new Date(f.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </Text>
      </View>
      {f.slaBreached && (
        <Text style={styles.slaBreach}>⚠ SLA Breached</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bg.card,
    borderRadius:    Radius.lg,
    padding:         Spacing.md,
    marginBottom:    Spacing.sm,
    borderWidth:     1,
    borderColor:     Colors.bg.border,
  },
  topRow: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    marginBottom:   6,
    gap:            8,
  },
  title: {
    color:        Colors.text.primary,
    fontSize:     FontSize.md,
    fontWeight:   '700',
    marginBottom: 6,
  },
  badges:     { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  bountyBadge:{
    backgroundColor: Colors.status.paid + '20',
    borderRadius:    Radius.md,
    borderWidth:     1,
    borderColor:     Colors.status.paid + '50',
    paddingHorizontal: 10,
    paddingVertical:  6,
    alignSelf:       'flex-start',
  },
  bountyText: { color: Colors.status.paid, fontWeight: '800', fontSize: FontSize.sm },
  meta: { flexDirection: 'row', justifyContent: 'space-between' },
  metaText: { color: Colors.text.muted, fontSize: FontSize.xs },
  slaBreach: { color: Colors.severity.critical, fontSize: FontSize.xs, fontWeight: '700', marginTop: 4 },
});
