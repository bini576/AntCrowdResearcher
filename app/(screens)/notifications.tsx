/**
 * app/(screens)/notifications.tsx  —  Full Notifications Screen
 *
 * Groups notifications by category, supports mark all read,
 * and shows smart icons based on title keywords.
 */
import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  RefreshControl, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useNotifications } from '../../hooks/useNotifications';
import NotificationItem     from '../../components/NotificationItem';
import EmptyState           from '../../components/EmptyState';
import LoadingScreen        from '../../components/LoadingScreen';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

const FILTER_TABS = [
  { key: 'all',      label: 'All' },
  { key: 'unread',   label: 'Unread' },
  { key: 'reward',   label: 'Rewards' },
  { key: 'task',     label: 'Tasks' },
];

function matchesTab(title: string, tab: string): boolean {
  if (tab === 'all') return true;
  const t = title.toLowerCase();
  if (tab === 'unread') return true; // filtered at list level
  if (tab === 'reward')  return t.includes('reward') || t.includes('paid') || t.includes('bounty') || t.includes('payment');
  if (tab === 'task')    return t.includes('task') || t.includes('assign') || t.includes('engagement') || t.includes('invite');
  return true;
}

export default function NotificationsScreen() {
  const { notifications, unreadCount, loading, refresh, markRead, markAllRead } = useNotifications();
  const [activeTab, setActiveTab] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => { setRefreshing(true); await refresh(); setRefreshing(false); };

  const filtered = notifications.filter(n => {
    if (activeTab === 'unread') return !n.read;
    return matchesTab(n.title, activeTab);
  });

  if (loading && !notifications.length) return <LoadingScreen message="Loading notifications…" />;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      {/* Header */}
      <LinearGradient colors={['#0a1628', '#0D1525', Colors.bg.primary]} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <MaterialCommunityIcons name="arrow-left" size={22} color={Colors.text.primary} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Notifications</Text>
              {unreadCount > 0 && <Text style={styles.sub}>{unreadCount} unread</Text>}
            </View>
            {unreadCount > 0 && (
              <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead}>
                <Text style={styles.markAllText}>Mark all read</Text>
              </TouchableOpacity>
            )}
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTER_TABS.map(tab => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity key={tab.key} style={[styles.filterChip, active && styles.filterChipActive]} onPress={() => setActiveTab(tab.key)}>
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{tab.label}</Text>
              {tab.key === 'unread' && unreadCount > 0 && (
                <View style={styles.filterBadge}><Text style={styles.filterBadgeText}>{unreadCount}</Text></View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <NotificationItem
            notification={item}
            onPress={() => { if (!item.read) markRead(item.id); }}
          />
        )}
        ListEmptyComponent={
          <EmptyState icon="bell-off-outline" title="No notifications" subtitle="You're all caught up!" />
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.brand.primary} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header:    { paddingBottom: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, gap: 12 },
  backBtn:   { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.bg.card, borderWidth: 1, borderColor: Colors.bg.border, justifyContent: 'center', alignItems: 'center' },
  title:     { color: Colors.text.primary, fontSize: FontSize.xxl, fontWeight: '800' },
  sub:       { color: Colors.text.muted, fontSize: FontSize.sm },
  markAllBtn:{ backgroundColor: Colors.brand.muted, borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: Colors.brand.border },
  markAllText:{ color: Colors.brand.primary, fontSize: FontSize.xs, fontWeight: '700' },

  filterRow: { flexDirection: 'row', paddingHorizontal: Spacing.md, gap: 8, marginBottom: Spacing.sm },
  filterChip:{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.bg.secondary, borderWidth: 1, borderColor: Colors.bg.border, flexDirection: 'row', alignItems: 'center', gap: 4 },
  filterChipActive: { backgroundColor: Colors.brand.primary, borderColor: Colors.brand.primary },
  filterText:{ color: Colors.text.muted, fontSize: FontSize.sm, fontWeight: '600' },
  filterTextActive: { color: Colors.text.inverse },
  filterBadge: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 10, paddingHorizontal: 5, paddingVertical: 1 },
  filterBadgeText: { color: '#fff', fontSize: 9, fontWeight: '800' },

  list: { paddingHorizontal: Spacing.md, paddingBottom: 40 },
});
