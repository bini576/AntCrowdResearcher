/**
 * hooks/usePushNotifications.ts
 *
 * ⚠️  expo-notifications REMOTE push support was removed from Expo Go in SDK 53.
 *     The native module throws via React Native's ErrorUtils (not catchable by try/catch).
 *
 * This hook is a safe no-op stub for Expo Go testing.
 * Push token registration is skipped entirely — it requires a dev build:
 *
 *   npx expo run:android   (or run:ios)
 *
 * All other app features work normally without this.
 * When you have a dev build, swap this file back to the full implementation.
 */

export interface PushNotificationState {
  pushToken:    string | null;
  notification: any | null;
}

export function usePushNotifications(): PushNotificationState {
  // No-op in Expo Go. Returns null values — callers handle null gracefully.
  return { pushToken: null, notification: null };
}
