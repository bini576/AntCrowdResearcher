/**
 * EngagementCard.tsx  (refreshed)
 * Card for active engagement / task with SLA countdown chip.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../constants/theme';
import { Engagement } from '../services/api';
import StatusBadge from './StatusBadge';
import ServiceBadge from './ServiceBadge';
import SLACountdown from './SLACountdown';

interface Props { engagement: Engagement }

export default function EngagementCard({ engagement: e }: Props) {
  return (
    <TouchableOpacity
      style={[styles.card, Shadow.sm]}
      activeOpacity={0.75}
      onPress={() => router.push({ pathname: '/(screens)/task/[id]', params: { id: e.id } })}
    >
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={2}>{e.title}</Text>
          <View style={styles.badges}>
            <StatusBadge status={e.status} />
            <ServiceBadge type={e.type} size="sm" />
          </View>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.text.muted} />
      </View>

      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="crosshairs-gps" size={12} color={Colors.text.muted} />
          <Text style={styles.metaText} numberOfLines={1}>{e.target || 'Target TBD'}</Text>
        </View>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="currency-usd" size={12} color={Colors.text.muted} />
          <Text style={styles.metaText}>${(e.budget || 0).toLocaleString()}</Text>
        </View>
      </View>

      {e.deadline && <SLACountdown deadline={e.deadline} compact />}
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
    marginBottom:   Spacing.sm,
  },
  title: {
    color:      Colors.text.primary,
    fontSize:   FontSize.md,
    fontWeight: '700',
    marginBottom: 6,
  },
  badges: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  meta: {
    flexDirection: 'row',
    gap:           16,
    marginBottom:  Spacing.sm,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: Colors.text.muted, fontSize: FontSize.xs },
});
