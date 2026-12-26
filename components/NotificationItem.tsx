/**
 * NotificationItem.tsx  (refreshed)
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, FontSize, Radius, Spacing } from '../constants/theme';
import { Notification } from '../services/api';

interface Props {
  notification: Notification;
  onPress:      () => void;
}

function notifIcon(title: string): React.ComponentProps<typeof MaterialCommunityIcons>['name'] {
  const t = title.toLowerCase();
  if (t.includes('assign') || t.includes('task'))    return 'clipboard-check';
  if (t.includes('reward') || t.includes('paid'))    return 'wallet';
  if (t.includes('finding') || t.includes('review')) return 'bug-check';
  if (t.includes('invite'))                          return 'email-open';
  if (t.includes('reject') || t.includes('decline')) return 'close-circle';
  if (t.includes('triage'))                          return 'list-status';
  return 'bell';
}

export default function NotificationItem({ notification: n, onPress }: Props) {
  return (
    <TouchableOpacity
      style={[styles.item, !n.read && styles.unread]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.iconCircle, { backgroundColor: n.read ? Colors.bg.muted : Colors.brand.muted }]}>
        <MaterialCommunityIcons
          name={notifIcon(n.title)}
          size={16}
          color={n.read ? Colors.text.muted : Colors.brand.primary}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: n.read ? Colors.text.secondary : Colors.text.primary }]}>
          {n.title}
        </Text>
        <Text style={styles.message} numberOfLines={2}>{n.message}</Text>
        <Text style={styles.date}>
          {new Date(n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
      {!n.read && <View style={styles.dot} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    backgroundColor: Colors.bg.card,
    borderRadius:   Radius.lg,
    padding:        Spacing.md,
    marginBottom:   Spacing.xs,
    borderWidth:    1,
    borderColor:    Colors.bg.border,
    gap:            12,
  },
  unread: { borderColor: Colors.brand.border },
  iconCircle: {
    width:          38,
    height:         38,
    borderRadius:   19,
    justifyContent: 'center',
    alignItems:     'center',
  },
  title:   { fontSize: FontSize.base, fontWeight: '700', marginBottom: 2 },
  message: { color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 18 },
  date:    { color: Colors.text.muted, fontSize: FontSize.xs, marginTop: 4 },
  dot: {
    width:           8,
    height:          8,
    borderRadius:    4,
    backgroundColor: Colors.brand.primary,
    marginTop:       4,
  },
});
