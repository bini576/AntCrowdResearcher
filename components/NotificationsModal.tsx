import React from 'react';
import { Modal, View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNotifications } from '../hooks/useNotifications';
import NotificationItem from './NotificationItem';
import EmptyState from './EmptyState';
import LoadingScreen from './LoadingScreen';
import ErrorBanner from './ErrorBanner';
import { Colors, Spacing, FontSize } from '../constants/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function NotificationsModal({ visible, onClose }: Props) {
  const { notifications, loading, error, refresh, markRead, markAllRead } = useNotifications();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: Spacing.lg,
            paddingTop: 60,
            paddingBottom: Spacing.md,
            borderBottomWidth: 1,
            borderBottomColor: Colors.bg.border,
          }}
        >
          <Text style={{ color: Colors.text.primary, fontSize: FontSize.xl, fontWeight: '700' }}>Notifications</Text>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <TouchableOpacity onPress={markAllRead}>
              <Text style={{ color: Colors.brand.primary, fontWeight: '600' }}>Mark all read</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose}>
              <MaterialCommunityIcons name="close" size={24} color={Colors.text.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        {loading ? (
          <LoadingScreen message="Loading notifications..." />
        ) : error ? (
          <ErrorBanner message={error} onRetry={refresh} />
        ) : notifications.length === 0 ? (
          <EmptyState icon="bell-off-outline" title="You're all caught up 🎉" />
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <NotificationItem
                notification={item}
                onPress={() => markRead(item.id)}
              />
            )}
            contentContainerStyle={{ padding: Spacing.md }}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={Colors.brand.primary} />
            }
          />
        )}
      </View>
    </Modal>
  );
}
