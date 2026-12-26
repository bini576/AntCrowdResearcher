/**
 * SLACountdown.tsx
 * Live countdown timer for engagement deadlines.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Radius } from '../constants/theme';

interface Props {
  deadline: string; // ISO date string
  compact?: boolean;
}

function getTimeLeft(deadline: string) {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return null;
  const days    = Math.floor(diff / 86400000);
  const hours   = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds, diff };
}

function urgencyColor(diff: number) {
  const hours = diff / 3600000;
  if (hours < 24)  return Colors.severity.critical;
  if (hours < 72)  return Colors.severity.medium;
  return Colors.brand.primary;
}

export default function SLACountdown({ deadline, compact = false }: Props) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(deadline));

  useEffect(() => {
    const tick = setInterval(() => setTimeLeft(getTimeLeft(deadline)), 1000);
    return () => clearInterval(tick);
  }, [deadline]);

  if (!timeLeft) {
    return (
      <View style={[styles.chip, { backgroundColor: Colors.severity.critical + '20', borderColor: Colors.severity.critical + '50' }]}>
        <Text style={[styles.label, { color: Colors.severity.critical }]}>⚠ DEADLINE PASSED</Text>
      </View>
    );
  }

  const color = urgencyColor(timeLeft.diff);

  if (compact) {
    const label = timeLeft.days > 0
      ? `${timeLeft.days}d ${timeLeft.hours}h`
      : `${timeLeft.hours}h ${timeLeft.minutes}m`;
    return (
      <View style={[styles.chip, { backgroundColor: color + '20', borderColor: color + '50' }]}>
        <Text style={[styles.label, { color }]}>⏱ {label}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.full, { borderColor: color + '40' }]}>
      <Text style={[styles.title, { color: Colors.text.secondary }]}>TIME REMAINING</Text>
      <View style={styles.row}>
        {[
          { v: timeLeft.days,    u: 'D' },
          { v: timeLeft.hours,   u: 'H' },
          { v: timeLeft.minutes, u: 'M' },
          { v: timeLeft.seconds, u: 'S' },
        ].map(({ v, u }) => (
          <View key={u} style={styles.unit}>
            <Text style={[styles.num, { color }]}>{String(v).padStart(2, '0')}</Text>
            <Text style={styles.unitLabel}>{u}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 10,
    paddingVertical:    4,
    borderRadius:       Radius.full,
    borderWidth:        1,
    alignSelf:          'flex-start',
  },
  label: { fontSize: FontSize.xs, fontWeight: '700' },
  full: {
    backgroundColor: Colors.bg.card,
    borderRadius:    Radius.lg,
    borderWidth:     1,
    padding:         16,
  },
  title: {
    fontSize:      FontSize.xs,
    fontWeight:    '700',
    letterSpacing: 1.2,
    marginBottom:  10,
  },
  row: { flexDirection: 'row', gap: 12 },
  unit: { alignItems: 'center' },
  num: { fontSize: FontSize.xxl, fontWeight: '800', fontVariant: ['tabular-nums'] },
  unitLabel: { fontSize: FontSize.xs, color: Colors.text.muted, fontWeight: '600' },
});
