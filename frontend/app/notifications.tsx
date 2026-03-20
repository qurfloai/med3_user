import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING } from '../constants/theme';

const MOCK_NOTIFICATIONS = [
  { id: '1', type: 'delivery', title: 'Order Out for Delivery', body: 'Your order #ORD001 is on its way! ETA: 15 mins', time: '2 min ago', read: false, icon: 'bicycle' },
  { id: '2', type: 'chat', title: 'New Message from Dr. Sarah', body: 'Please take the prescribed medicine after meals', time: '15 min ago', read: false, icon: 'chatbubble' },
  { id: '3', type: 'reminder', title: 'Medicine Reminder', body: 'Time to take Paracetamol 500mg', time: '1 hour ago', read: false, icon: 'alarm' },
  { id: '4', type: 'offer', title: 'Flash Sale! 30% OFF', body: 'Flat 30% off on all vitamins. Use code: VITA30', time: '3 hours ago', read: true, icon: 'pricetag' },
  { id: '5', type: 'appointment', title: 'Appointment Tomorrow', body: 'Reminder: Dr. Michael Chen at 10:00 AM', time: '5 hours ago', read: true, icon: 'calendar' },
  { id: '6', type: 'delivery', title: 'Order Delivered', body: 'Your order #ORD002 has been delivered successfully', time: '1 day ago', read: true, icon: 'checkmark-circle' },
];

const TYPE_COLORS: Record<string, string> = {
  delivery: '#10B981', chat: '#7C3AED', reminder: '#F59E0B',
  offer: '#EF4444', appointment: '#3B82F6',
};

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? notifications :
    filter === 'unread' ? notifications.filter(n => !n.read) :
    notifications.filter(n => n.type === filter);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}><Text style={styles.unreadText}>{unreadCount}</Text></View>
          )}
        </View>
        <TouchableOpacity onPress={markAllRead}>
          <Text style={styles.markRead}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={{ paddingRight: 16 }}>
        {['all', 'unread', 'delivery', 'chat', 'reminder', 'appointment'].map(f => (
          <TouchableOpacity key={f} style={[styles.filterChip, filter === f && styles.filterChipActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.notifCard, !item.read && styles.notifCardUnread]}>
            <View style={[styles.notifIcon, { backgroundColor: (TYPE_COLORS[item.type] || COLORS.brandPrimary) + '15' }]}>
              <Ionicons name={item.icon as any} size={20} color={TYPE_COLORS[item.type] || COLORS.brandPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.notifTitle}>{item.title}</Text>
              <Text style={styles.notifBody}>{item.body}</Text>
              <Text style={styles.notifTime}>{item.time}</Text>
            </View>
            {!item.read && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={48} color={COLORS.textTertiary} />
            <Text style={styles.emptyText}>No notifications</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  unreadBadge: { backgroundColor: COLORS.error, minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  markRead: { fontSize: 13, fontWeight: '600', color: COLORS.brandPrimary },
  filterScroll: { paddingLeft: SPACING.md, marginBottom: SPACING.sm, maxHeight: 44 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: COLORS.backgroundSecondary, marginRight: 8 },
  filterChipActive: { backgroundColor: COLORS.brandPrimary },
  filterText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  filterTextActive: { color: '#FFFFFF' },
  notifCard: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: SPACING.md, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border + '40' },
  notifCardUnread: { backgroundColor: COLORS.brandPrimary + '05' },
  notifIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  notifTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  notifBody: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2, lineHeight: 18 },
  notifTime: { fontSize: 11, color: COLORS.textTertiary, marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.brandPrimary, marginTop: 4 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 14, color: COLORS.textTertiary, marginTop: 8 },
});
