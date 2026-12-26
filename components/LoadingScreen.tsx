/**
 * LoadingScreen.tsx  (refreshed)
 */
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors, FontSize } from '../constants/theme';

export default function LoadingScreen({ message }: { message?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.brand.primary} />
      {message ? <Text style={styles.text}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:           1,
    justifyContent: 'center',
    alignItems:     'center',
    backgroundColor: Colors.bg.primary,
    gap: 14,
  },
  text: { color: Colors.text.secondary, fontSize: FontSize.base },
});
