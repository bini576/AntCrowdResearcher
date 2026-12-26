/**
 * EmptyState.tsx  (refreshed)
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing } from '../constants/theme';

interface Props {
  icon:      React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  title:     string;
  subtitle?: string;
}

export default function EmptyState({ icon, title, subtitle }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons name={icon} size={32} color={Colors.text.muted} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:    { alignItems: 'center', paddingVertical: Spacing.xl },
  iconWrap:{
    width:           60,
    height:          60,
    borderRadius:    30,
    backgroundColor: Colors.bg.muted,
    justifyContent:  'center',
    alignItems:      'center',
    marginBottom:    Spacing.md,
  },
  title:    { color: Colors.text.secondary, fontSize: FontSize.base, fontWeight: '600' },
  subtitle: { color: Colors.text.muted, fontSize: FontSize.sm, marginTop: 4, textAlign: 'center' },
});
