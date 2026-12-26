/**
 * StatCard.tsx  (refreshed)
 * Compact stat card with gradient icon accent.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, FontSize, Radius, Shadow } from '../constants/theme';

interface Props {
  label: string;
  value: string | number;
  icon:  React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  color: string;
}

export default function StatCard({ label, value, icon, color }: Props) {
  return (
    <View style={[styles.card, Shadow.sm]}>
      <View style={[styles.iconWrap, { backgroundColor: color + '20' }]}>
        <MaterialCommunityIcons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.value} numberOfLines={1}>{value}</Text>
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bg.card,
    borderRadius:    Radius.lg,
    padding:         14,
    marginRight:     12,
    width:           110,
    borderWidth:     1,
    borderColor:     Colors.bg.border,
    alignItems:      'center',
  },
  iconWrap: {
    width:          40,
    height:         40,
    borderRadius:   Radius.md,
    justifyContent: 'center',
    alignItems:     'center',
    marginBottom:   8,
  },
  value: {
    color:      Colors.text.primary,
    fontSize:   FontSize.lg,
    fontWeight: '800',
  },
  label: {
    color:     Colors.text.muted,
    fontSize:  FontSize.xs,
    marginTop: 2,
    textAlign: 'center',
  },
});
