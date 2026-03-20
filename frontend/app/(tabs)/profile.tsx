import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../../constants/theme';

const MENU_ITEMS = [
  { id: 'orders', icon: 'receipt-outline', title: 'Order History', color: '#7C3AED', route: '/order-history' },
  { id: 'wallet', icon: 'wallet-outline', title: 'My Wallet', color: '#10B981', route: '/wallet' },
  { id: 'addresses', icon: 'location-outline', title: 'My Addresses', color: '#EF4444', route: '/addresses' },
  { id: 'reminders', icon: 'alarm-outline', title: 'Medicine Reminders', color: '#F59E0B', route: '/medicine-reminders' },
  { id: 'prescription', icon: 'camera-outline', title: 'Scan Prescription', color: '#3B82F6', route: '/prescription-scan' },
  { id: 'records', icon: 'document-text-outline', title: 'Health Records', color: '#06B6D4', route: '' },
  { id: 'notifications', icon: 'notifications-outline', title: 'Notifications', color: '#EC4899', route: '/notifications' },
  { id: 'help', icon: 'help-circle-outline', title: 'Help & Support', color: '#6B7280', route: '' },
  { id: 'logout', icon: 'log-out-outline', title: 'Logout', color: '#EF4444', route: 'logout' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState('Guest User');
  const [userEmail, setUserEmail] = useState('guest@qureflo.com');

  const fetchData = async () => {
    try {
      const name = await AsyncStorage.getItem('user_name');
      if (name) setUserName(name);
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      const [ordersRes, recordsRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/orders?user_id=${userId}`),
        fetch(`${BACKEND_URL}/api/health-records?user_id=${userId}`),
      ]);
      setOrders(await ordersRes.json());
      setRecords(await recordsRes.json());
    } catch (e) { console.log(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.brandPrimary} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity testID="settings-btn" style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{userName}</Text>
            <Text style={styles.profileEmail}>{userEmail}</Text>
          </View>
          <TouchableOpacity testID="edit-profile-btn" style={styles.editBtn}>
            <Ionicons name="create-outline" size={18} color={COLORS.brandPrimary} />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{orders.length}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{records.length}</Text>
            <Text style={styles.statLabel}>Records</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Reminders</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.id}
              testID={`menu-${item.id}`}
              style={[styles.menuItem, i < MENU_ITEMS.length - 1 && styles.menuBorder]}
              onPress={async () => {
                if (item.route === 'logout') {
                  await AsyncStorage.clear();
                  router.replace('/');
                  return;
                }
                if (item.route) { router.push(item.route as any); return; }
                setActiveSection(activeSection === item.id ? null : item.id);
              }}
            >
              <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon as any} size={20} color={item.color} />
              </View>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Ionicons name={activeSection === item.id ? 'chevron-down' : 'chevron-forward'} size={18} color={COLORS.textTertiary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Orders Section */}
        {activeSection === 'orders' && (
          <View style={styles.sectionContent}>
            <Text style={styles.sectionHeader}>Recent Orders</Text>
            {orders.length === 0 ? (
              <Text style={styles.emptyText}>No orders yet</Text>
            ) : (
              orders.slice(0, 5).map((order: any, i: number) => (
                <View key={i} style={styles.orderCard}>
                  <View style={styles.orderIcon}>
                    <Ionicons name={order.is_instamed ? 'flash' : 'cube'} size={18} color={order.is_instamed ? COLORS.accent : COLORS.brandPrimary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderTitle}>{order.items?.length || 0} items</Text>
                    <Text style={styles.orderSub}>{order.delivery_type} • ${order.total?.toFixed(2)}</Text>
                  </View>
                  <View style={[styles.orderStatus, { backgroundColor: order.status === 'confirmed' ? '#10B98115' : '#F59E0B15' }]}>
                    <Text style={[styles.orderStatusText, { color: order.status === 'confirmed' ? COLORS.success : COLORS.accent }]}>{order.status}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* Health Records Section */}
        {activeSection === 'records' && (
          <View style={styles.sectionContent}>
            <Text style={styles.sectionHeader}>Health Records</Text>
            {records.length === 0 ? (
              <Text style={styles.emptyText}>No health records yet</Text>
            ) : (
              records.map((record: any, i: number) => (
                <View key={i} style={styles.recordCard}>
                  <Ionicons name="document-text" size={20} color={COLORS.brandSecondary} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.recordTitle}>{record.title}</Text>
                    <Text style={styles.recordSub}>{record.doctor_name} • {record.date}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: SPACING.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg },
  title: { fontSize: FONT_SIZES.h2, fontWeight: '800', color: COLORS.textPrimary },
  settingsBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarText: { fontSize: 24, fontWeight: '800', color: '#FFFFFF' },
  profileName: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary },
  profileEmail: { fontSize: FONT_SIZES.bodySm, color: COLORS.textSecondary, marginTop: 2 },
  editBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: SPACING.md },
  statCard: { flex: 1, backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  statValue: { fontSize: FONT_SIZES.h2, fontWeight: '800', color: COLORS.brandPrimary },
  statLabel: { fontSize: FONT_SIZES.caption, color: COLORS.textSecondary, marginTop: 2, fontWeight: '500' },
  menuCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, overflow: 'hidden', marginBottom: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuTitle: { flex: 1, fontSize: FONT_SIZES.bodyMd, fontWeight: '600', color: COLORS.textPrimary },
  sectionContent: { backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md },
  sectionHeader: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12 },
  emptyText: { fontSize: FONT_SIZES.bodySm, color: COLORS.textTertiary, textAlign: 'center', padding: 20 },
  orderCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  orderIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  orderTitle: { fontSize: FONT_SIZES.bodySm, fontWeight: '600', color: COLORS.textPrimary },
  orderSub: { fontSize: FONT_SIZES.caption, color: COLORS.textSecondary },
  orderStatus: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  orderStatusText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  recordCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  recordTitle: { fontSize: FONT_SIZES.bodySm, fontWeight: '600', color: COLORS.textPrimary },
  recordSub: { fontSize: FONT_SIZES.caption, color: COLORS.textSecondary },
});
