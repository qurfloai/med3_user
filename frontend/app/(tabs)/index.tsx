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

const QUICK_ACCESS = [
  { id: '1', title: 'Order\nMedicine', icon: 'medkit', color: '#7C3AED', route: '/(tabs)/pharmacy' },
  { id: '2', title: 'Find\nDoctors', icon: 'people', color: '#10B981', route: '/(tabs)/doctors' },
  { id: '3', title: 'Lab\nTests', icon: 'flask', color: '#F59E0B', route: '/(tabs)/pharmacy' },
  { id: '4', title: 'Health\nRecords', icon: 'document-text', color: '#EF4444', route: '/(tabs)/profile' },
];

const HEALTH_TIPS = [
  { id: '1', title: 'Stay Hydrated', desc: 'Drink 8 glasses of water daily', icon: 'water' },
  { id: '2', title: 'Sleep Well', desc: '7-8 hours of quality sleep', icon: 'moon' },
  { id: '3', title: 'Exercise Daily', desc: '30 minutes of activity', icon: 'fitness' },
];

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('Guest');
  const [defaultAddress, setDefaultAddress] = useState<any>(null);

  const fetchData = async () => {
    try {
      const name = await AsyncStorage.getItem('user_name');
      if (name) setUserName(name);
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      const [apptRes, addrRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/appointments?user_id=${userId}`),
        fetch(`${BACKEND_URL}/api/addresses?user_id=${userId}`),
      ]);
      const appts = await apptRes.json();
      setAppointments(appts.slice(0, 2));
      const addrs = await addrRes.json();
      const def = addrs.find((a: any) => a.is_default) || addrs[0] || null;
      setDefaultAddress(def);
    } catch (e) { console.log(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.brandPrimary} />}
      >
        {/* Address Bar */}
        <TouchableOpacity testID="address-bar" style={styles.addressBar} onPress={() => router.push('/addresses')}>
          <Ionicons name="location" size={18} color={COLORS.brandPrimary} />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.addressLabel}>{defaultAddress?.label || 'Set Location'}</Text>
            <Text style={styles.addressText} numberOfLines={1}>{defaultAddress?.full_address || 'Tap to add your address'}</Text>
          </View>
          <Ionicons name="chevron-down" size={18} color={COLORS.textTertiary} />
        </TouchableOpacity>

        {/* Header with Profile */}
        <View style={styles.header}>
          <TouchableOpacity testID="home-profile-btn" style={styles.profileBtn} onPress={() => router.push('/(tabs)/profile')}>
            <View style={styles.profileAvatar}>
              <Text style={styles.profileInitial}>{userName.charAt(0).toUpperCase()}</Text>
            </View>
            <View>
              <Text style={styles.greeting} testID="home-greeting">{getGreeting()}</Text>
              <Text style={styles.userName}>{userName}</Text>
            </View>
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity testID="wallet-btn-home" style={styles.headerIcon} onPress={() => router.push('/wallet')}>
              <Ionicons name="wallet-outline" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity testID="notification-btn" style={styles.headerIcon} onPress={() => router.push('/(tabs)/profile')}>
              <Ionicons name="notifications-outline" size={22} color={COLORS.textPrimary} />
              <View style={styles.notifDot} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search */}
        <TouchableOpacity testID="home-search-bar" style={styles.searchBar} onPress={() => router.push('/(tabs)/pharmacy')}>
          <Ionicons name="search-outline" size={20} color={COLORS.textTertiary} />
          <Text style={styles.searchPlaceholder}>Search medicines, doctors...</Text>
          <TouchableOpacity testID="voice-search-home" onPress={() => router.push('/(tabs)/pharmacy')}>
            <Ionicons name="mic-outline" size={22} color={COLORS.brandPrimary} />
          </TouchableOpacity>
        </TouchableOpacity>

        {/* InstaMed Banner */}
        <TouchableOpacity testID="instamed-banner" style={styles.instamedBanner} activeOpacity={0.9} onPress={() => router.push('/(tabs)/pharmacy')}>
          <View style={styles.instamedContent}>
            <View style={styles.instamedBadge}>
              <Ionicons name="flash" size={14} color="#FFFFFF" />
              <Text style={styles.instamedBadgeText}>InstaMed</Text>
            </View>
            <Text style={styles.instamedTitle}>Express Delivery</Text>
            <Text style={styles.instamedSubtitle}>Get medicines in 30 mins</Text>
            <View style={styles.instamedCta}>
              <Text style={styles.instamedCtaText}>Order Now</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </View>
          </View>
          <View style={styles.instamedIconWrapper}>
            <Ionicons name="rocket" size={48} color="rgba(255,255,255,0.3)" />
          </View>
        </TouchableOpacity>

        {/* Quick Access */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Access</Text>
        </View>
        <View style={styles.quickGrid}>
          {QUICK_ACCESS.map((item) => (
            <TouchableOpacity key={item.id} testID={`quick-access-${item.id}`} style={styles.quickCard} onPress={() => router.push(item.route as any)} activeOpacity={0.8}>
              <View style={[styles.quickIconWrap, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon as any} size={28} color={item.color} />
              </View>
              <Text style={styles.quickLabel}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Upcoming Appointments */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/appointments')}><Text style={styles.viewAll}>View all</Text></TouchableOpacity>
        </View>
        {loading ? (
          <ActivityIndicator color={COLORS.brandPrimary} style={{ padding: 20 }} />
        ) : appointments.length === 0 ? (
          <TouchableOpacity testID="book-appointment-cta" style={styles.emptyApptCard} onPress={() => router.push('/(tabs)/doctors')}>
            <Ionicons name="calendar-outline" size={32} color={COLORS.brandPrimary} />
            <Text style={styles.emptyApptText}>No upcoming appointments</Text>
            <Text style={styles.emptyApptSub}>Book a consultation with a doctor</Text>
          </TouchableOpacity>
        ) : (
          appointments.map((appt, i) => (
            <View key={i} style={styles.apptCard}>
              <View style={styles.apptIconWrap}><Ionicons name="person" size={24} color={COLORS.brandPrimary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.apptDoctor}>{appt.doctor_name}</Text>
                <Text style={styles.apptSpecialty}>{appt.specialty}</Text>
                <Text style={styles.apptTime}>{appt.date} - {appt.time_slot}</Text>
              </View>
              <View style={[styles.apptStatus, appt.status === 'confirmed' ? styles.statusConfirmed : styles.statusCancelled]}>
                <Text style={[styles.apptStatusText, { color: appt.status === 'confirmed' ? COLORS.success : COLORS.error }]}>{appt.status}</Text>
              </View>
            </View>
          ))
        )}

        {/* Health Tips */}
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Health Tips</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 100 }}>
          {HEALTH_TIPS.map((tip) => (
            <View key={tip.id} style={styles.tipCard}>
              <View style={styles.tipIconWrap}><Ionicons name={tip.icon as any} size={24} color={COLORS.brandPrimary} /></View>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipDesc}>{tip.desc}</Text>
            </View>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: SPACING.md },
  addressBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.md, padding: 12, marginBottom: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  addressLabel: { fontSize: 11, fontWeight: '700', color: COLORS.brandPrimary, textTransform: 'uppercase', letterSpacing: 0.5 },
  addressText: { fontSize: 13, color: COLORS.textSecondary, marginTop: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  profileBtn: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  profileAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  profileInitial: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  greeting: { fontSize: FONT_SIZES.bodySm, color: COLORS.textSecondary, fontWeight: '500' },
  userName: { fontSize: FONT_SIZES.bodyLg, fontWeight: '800', color: COLORS.textPrimary, marginTop: 1 },
  headerRight: { flexDirection: 'row', gap: 10 },
  headerIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  notifDot: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.error },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  searchPlaceholder: { flex: 1, marginLeft: SPACING.sm, fontSize: FONT_SIZES.bodySm, color: COLORS.textTertiary },
  instamedBanner: { flexDirection: 'row', backgroundColor: COLORS.brandPrimary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.lg, overflow: 'hidden' },
  instamedContent: { flex: 1 },
  instamedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 8 },
  instamedBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700', marginLeft: 4 },
  instamedTitle: { fontSize: FONT_SIZES.h3, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  instamedSubtitle: { fontSize: FONT_SIZES.bodySm, color: 'rgba(255,255,255,0.8)', marginBottom: 12 },
  instamedCta: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  instamedCtaText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginRight: 6 },
  instamedIconWrapper: { justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary },
  viewAll: { fontSize: FONT_SIZES.bodySm, color: COLORS.brandPrimary, fontWeight: '600' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: SPACING.lg },
  quickCard: { width: '48%', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  quickIconWrap: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  quickLabel: { fontSize: FONT_SIZES.bodySm, fontWeight: '600', color: COLORS.textPrimary, textAlign: 'center', lineHeight: 18 },
  emptyApptCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.xl, alignItems: 'center', marginBottom: SPACING.lg, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  emptyApptText: { fontSize: FONT_SIZES.bodyMd, fontWeight: '600', color: COLORS.textPrimary, marginTop: 8 },
  emptyApptSub: { fontSize: FONT_SIZES.bodySm, color: COLORS.textSecondary, marginTop: 4 },
  apptCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  apptIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  apptDoctor: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary },
  apptSpecialty: { fontSize: FONT_SIZES.bodySm, color: COLORS.textSecondary },
  apptTime: { fontSize: FONT_SIZES.caption, color: COLORS.brandPrimary, fontWeight: '600', marginTop: 2 },
  apptStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusConfirmed: { backgroundColor: '#10B98115' },
  statusCancelled: { backgroundColor: '#EF444415' },
  apptStatusText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  tipCard: { width: 160, backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginRight: SPACING.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  tipIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  tipTitle: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  tipDesc: { fontSize: FONT_SIZES.caption, color: COLORS.textSecondary, lineHeight: 16 },
});
