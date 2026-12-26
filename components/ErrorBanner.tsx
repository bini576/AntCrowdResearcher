/**
 * ErrorBanner.tsx  (refreshed)
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, FontSize, Radius, Spacing } from '../constants/theme';

interface Props { message: string; onRetry?: () => void }

export default function ErrorBanner({ message, onRetry }: Props) {
  return (
    <View style={styles.banner}>
      <MaterialCommunityIcons name="alert-circle" size={18} color={Colors.severity.critical} />
      <Text style={styles.text} numberOfLines={2}>{message}</Text>
      {onRetry && (
        <TouchableOpacity onPress={onRetry} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection:  'row',
    alignItems:     'center',
    backgroundColor: Colors.severity.critical + '15',
    borderRadius:   Radius.md,
    borderWidth:    1,
    borderColor:    Colors.severity.critical + '40',
    padding:        Spacing.sm,
    marginBottom:   Spacing.sm,
    gap:            8,
  },
  text:      { flex: 1, color: Colors.severity.critical, fontSize: FontSize.sm },
  retryBtn:  { paddingHorizontal: 10, paddingVertical: 4, backgroundColor: Colors.severity.critical + '25', borderRadius: Radius.full },
  retryText: { color: Colors.severity.critical, fontSize: FontSize.xs, fontWeight: '700' },
});
