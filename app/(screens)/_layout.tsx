/**
 * app/(screens)/_layout.tsx
 * Stack navigator for all deep-link screens (not tabs).
 */
import { Stack } from 'expo-router';
import { Colors } from '../../constants/theme';

export default function ScreensLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown:  false,
        contentStyle: { backgroundColor: Colors.bg.primary },
        animation:    'slide_from_right',
      }}
    />
  );
}
