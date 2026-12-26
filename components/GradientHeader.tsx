/**
 * GradientHeader.tsx
 *
 * Reusable gradient header strip with title + subtitle.
 * Uses expo-linear-gradient for the teal-to-blue or service-specific gradient.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, FontSize, Spacing } from '../constants/theme';

interface Props {
  title: string;
  subtitle?: string;
  gradient?: readonly [string, string, ...string[]];
  showBack?: boolean;
  rightElement?: React.ReactNode;
}

export default function GradientHeader({
  title,
  subtitle,
  gradient = ['#00D4AA', '#00B8F5'],
  showBack = false,
  rightElement,
}: Props) {
  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.row}>
        {showBack && (
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
          </TouchableOpacity>
        )}
        <View style={styles.textWrap}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {rightElement ?? <View style={{ width: 36 }} />}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop:        52,
    paddingBottom:     20,
    paddingHorizontal: Spacing.lg,
  },
  row: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width:          36,
    height:         36,
    borderRadius:   18,
    backgroundColor:'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems:     'center',
  },
  textWrap: {
    flex: 1,
    marginHorizontal: Spacing.sm,
  },
  title: {
    color:      '#fff',
    fontSize:   FontSize.xxl,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color:     'rgba(255,255,255,0.75)',
    fontSize:  FontSize.sm,
    marginTop: 2,
  },
});
