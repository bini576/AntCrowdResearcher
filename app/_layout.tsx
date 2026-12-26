/**
 * app/_layout.tsx  —  Root App Layout
 */
import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { PaperProvider, MD3DarkTheme } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { Colors } from '../constants/theme';
import { usePushNotifications } from '../hooks/usePushNotifications';

const paperTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary:    Colors.brand.primary,
    background: Colors.bg.primary,
    surface:    Colors.bg.card,
    onSurface:  Colors.text.primary,
  },
};

// Registers push token silently — pushToken = null in Expo Go (that is fine).
function NotificationSetup() {
  const { pushToken } = usePushNotifications();

  useEffect(() => {
    if (pushToken) {
      // TODO: send to backend — await authApi.registerPushToken(pushToken);
      console.log('[Push] Token ready:', pushToken);
    }
  }, [pushToken]);

  return null;
}

// Redirects the user dynamically when auth state changes (e.g. Sign Out)
function AuthObserver() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user) {
      if (!inAuthGroup) {
        // Not logged in and not in auth screens -> redirect to login
        router.replace('/(auth)/login');
      }
    } else {
      if (inAuthGroup) {
        // Logged in but on auth screens -> redirect to dashboard
        router.replace('/(tabs)');
      }
    }
  }, [user, loading, segments]);

  return null;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AuthObserver />
        <PaperProvider theme={paperTheme}>
          <StatusBar style="light" />
          <NotificationSetup />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.bg.primary },
              animation: 'slide_from_right',
            }}
          />
        </PaperProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}