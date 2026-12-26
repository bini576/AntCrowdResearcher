/**
 * StatusBadge.tsx  (refreshed)
 * Pill badge for submission/finding status.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Radius } from '../constants/theme';

interface Props { status: string }

const STATUS_MAP: Record<string, string> = {
  open:      Colors.status.open,
  triaged:   Colors.status.triaged,
  resolved:  Colors.status.resolved,
  paid:      Colors.status.paid,
  pending:   Colors.status.pending,
  active:    Colors.status.active,
  closed:    Colors.status.closed,
  rejected:  Colors.status.rejected,
  duplicate: Colors.status.duplicate,
  draft:     Colors.status.draft,
  approved:  Colors.status.approved,
  declined:  Colors.status.declined,
  accepted:  Colors.status.accepted,
  in_retest: Colors.status.inRetest,
};

export default function StatusBadge({ status }: Props) {
  const color = STATUS_MAP[status?.toLowerCase()] ?? Colors.text.muted;
  return (
    <View style={[styles.pill, { backgroundColor: color + '20', borderColor: color + '50' }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }]}>{status?.toUpperCase() ?? '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingHorizontal: 8,
    paddingVertical:   3,
    borderRadius:      Radius.full,
    borderWidth:       1,
    alignSelf:         'flex-start',
    gap:               4,
  },
  dot:  { width: 5, height: 5, borderRadius: 3 },
  text: { fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 0.5 },
});
