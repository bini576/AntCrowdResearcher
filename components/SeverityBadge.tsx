/**
 * SeverityBadge.tsx  (refreshed)
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Radius } from '../constants/theme';

const SEV_MAP: Record<string, string> = {
  critical:      Colors.severity.critical,
  high:          Colors.severity.high,
  medium:        Colors.severity.medium,
  low:           Colors.severity.low,
  informational: Colors.severity.informational,
  info:          Colors.severity.informational,
};

export default function SeverityBadge({ severity }: { severity: string }) {
  const color = SEV_MAP[severity?.toLowerCase()] ?? Colors.text.muted;
  return (
    <View style={[styles.pill, { backgroundColor: color + '20', borderColor: color + '50' }]}>
      <Text style={[styles.text, { color }]}>{severity?.toUpperCase() ?? '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 8,
    paddingVertical:   3,
    borderRadius:      Radius.full,
    borderWidth:       1,
    alignSelf:         'flex-start',
  },
  text: { fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 0.5 },
});
