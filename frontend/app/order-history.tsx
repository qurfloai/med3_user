import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../constants/theme';

const TABS = [
  { id: 'minto_med', label: 'Minto Med' },
  { id: 'normal', label: 'Normal Orders' },
];
const FILTERS = [
  { id: '', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
];

export default function OrderHistoryScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('minto_med');
  const [activeFilter, setActiveFilter] = useState('');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      const params = new URLSearchParams({ user_id: userId, source: activeTab });
      if (activeFilter) params.append('period', activeFilter);
      const res = await fetch(`${BACKEND_URL}/api/orders?${params}`);
      setOrders(await res.json());
    } catch (e) { console.log(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { setLoading(true); fetchOrders(); }, [activeTab, activeFilter]);

  const renderOrder = ({ item }: { item: any }) => (
    <View testID={`order-${item.id}`} style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={[styles.orderIcon, { backgroundColor: item.is_instamed ? '#F59E0B15' : '#7C3AED15' }]}>
          <Ionicons name={item.is_instamed ? 'flash' : 'cube'} size={20} color={item.is_instamed ? COLORS.accent : COLORS.brandPrimary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.orderId}>Order #{item.id?.slice(0, 8)}</Text>
          <Text style={styles.orderDate}>{new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'confirmed' ? '#10B98115' : '#F59E0B15' }]}>
          <Text style={[styles.statusText, { color: item.status === 'confirmed' ? COLORS.success : COLORS.accent }]}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.orderItems}>
        {(item.items || []).map((med: any, i: number) => (
          <Text key={i} style={styles.itemText}>{med.name} x{med.quantity}</Text>
        ))}
      </View>
      <View style={styles.orderFooter}>
        <Text style={styles.deliveryType}>
          <Ionicons name={item.is_instamed ? 'flash' : 'bicycle'} size={12} color={COLORS.textSecondary} /> {item.delivery_type}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <TouchableOpacity
            testID={`track-order-${item.id}`}
            style={styles.trackOrderBtn}
            onPress={() => router.push({ pathname: '/order-tracking', params: { orderId: item.id } })}
          >
            <Ionicons name="location" size={12} color={COLORS.brandPrimary} />
            <Text style={styles.trackOrderText}>Track</Text>
          </TouchableOpacity>
          <Text style={styles.orderTotal}>${item.total?.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="order-history-back" style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Order History</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            testID={`tab-${tab.id}`}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.id}
            testID={`filter-${f.id || 'all'}`}
            style={[styles.filterChip, activeFilter === f.id && styles.filterChipActive]}
            onPress={() => setActiveFilter(f.id)}
          >
            <Text style={[styles.filterText, activeFilter === f.id && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.brandPrimary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: SPACING.md, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrders(); }} tintColor={COLORS.brandPrimary} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No orders found</Text>
              <Text style={styles.emptySub}>Try a different filter or start ordering</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: FONT_SIZES.h3, fontWeight: '700', color: COLORS.textPrimary },
  tabRow: { flexDirection: 'row', paddingHorizontal: SPACING.md, marginBottom: SPACING.sm, gap: 10 },
  tab: { flex: 1, backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.brandPrimary },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  tabTextActive: { color: '#FFFFFF' },
  filterRow: { flexDirection: 'row', paddingHorizontal: SPACING.md, marginBottom: SPACING.md, gap: 8 },
  filterChip: { backgroundColor: COLORS.backgroundSecondary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.brandPrimary, borderColor: COLORS.brandPrimary },
  filterText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  filterTextActive: { color: '#FFFFFF' },
  orderCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  orderHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  orderIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  orderId: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  orderDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  orderItems: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  itemText: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 3 },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  deliveryType: { fontSize: 12, color: COLORS.textSecondary },
  orderTotal: { fontSize: 16, fontWeight: '800', color: COLORS.brandPrimary },
  trackOrderBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brandPrimary + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, gap: 4 },
  trackOrderText: { fontSize: 11, fontWeight: '700', color: COLORS.brandPrimary },
  emptyState: { alignItems: 'center', marginTop: 60, padding: 20 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
});
