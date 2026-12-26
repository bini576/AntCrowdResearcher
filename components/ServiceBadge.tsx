/**
 * ServiceBadge.tsx
 * Color-coded badge pill for a service name.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Radius } from '../constants/theme';

type ServiceKey = 'pentest' | 'bugBounty' | 'aiRedTeam' | 'challenge';

const SERVICE_META: Record<ServiceKey, { label: string; color: string }> = {
  pentest:   { label: 'Pen Testing',    color: Colors.service.pentest   },
  bugBounty: { label: 'Bug Bounty',     color: Colors.service.bugBounty },
  aiRedTeam: { label: 'AI Red Team',    color: Colors.service.aiRedTeam },
  challenge: { label: 'Challenge',      color: Colors.service.challenge },
};

function detectService(type: string): ServiceKey {
  const t = type?.toLowerCase() ?? '';
  if (t.includes('pen') || t.includes('pentest'))      return 'pentest';
  if (t.includes('bug') || t.includes('bounty'))       return 'bugBounty';
  if (t.includes('ai')  || t.includes('red'))          return 'aiRedTeam';
  if (t.includes('challenge') || t.includes('ctf'))    return 'challenge';
  return 'pentest';
}

interface Props {
  type: string;
  size?: 'sm' | 'md';
}

export default function ServiceBadge({ type, size = 'md' }: Props) {
  const key   = detectService(type);
  const meta  = SERVICE_META[key];
  const small = size === 'sm';
  return (
    <View style={[styles.pill, { backgroundColor: meta.color + '20', borderColor: meta.color + '50' }, small && styles.small]}>
      <Text style={[styles.text, { color: meta.color }, small && styles.smallText]}>
        {meta.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical:    4,
    borderRadius:       Radius.full,
    borderWidth:        1,
    alignSelf:          'flex-start',
  },
  small: { paddingHorizontal: 7, paddingVertical: 2 },
  text:  { fontSize: FontSize.sm,  fontWeight: '700' },
  smallText: { fontSize: FontSize.xs },
});
