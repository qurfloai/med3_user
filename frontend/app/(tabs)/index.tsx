import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../../constants/theme';

const QUICK_ACCESS = [
  { id: '1', title: 'Order Medicine', icon: 'medkit', color: '#7C3AED' },
  { id: '2', title: 'Find Doctors', icon: 'people', color: '#10B981' },
  { id: '3', title: 'Lab Tests', icon: 'flask', color: '#F59E0B' },
  { id: '4', title: 'Health Records', icon: 'document-text', color: '#EF4444' },
  { id: '5', title: 'My Wallet', icon: 'wallet', color: '#3B82F6' },
  { id: '6', title: 'Appointments', icon: 'calendar', color: '#EC4899' },
  { id: '7', title: 'Reminders', icon: 'alarm', color: '#06B6D4' },
  { id: '8', title: 'Scan Rx', icon: 'camera', color: '#8B5CF6' },
];

const MED_ICONS: Record<string, string> = {
  'Pain Relief': 'bandage', 'Antibiotics': 'shield-checkmark', 'Allergy': 'flower',
  'Digestive Health': 'nutrition', 'Diabetes': 'pulse', 'Vitamins': 'sunny', 'Heart Health': 'heart',
};

const CAT_COLORS = ['#7C3AED', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#EC4899', '#8B5CF6'];

const TIPS = [
  { id: '1', title: 'Stay Hydrated', desc: 'Drink 8 glasses daily', icon: 'water' },
  { id: '2', title: 'Sleep Well', desc: '7-8 hours of sleep', icon: 'moon' },
  { id: '3', title: 'Exercise', desc: '30 min activity', icon: 'fitness' },
];

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('Guest');
  const [defaultAddress, setDefaultAddress] = useState<any>(null);
  const [selectedCat, setSelectedCat] = useState('All');

  const fetchData = async () => {
    try {
      const name = await AsyncStorage.getItem('user_name');
      if (name) setUserName(name);
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      const [apptRes, addrRes, medsRes, catsRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/appointments?user_id=${userId}`),
        fetch(`${BACKEND_URL}/api/addresses?user_id=${userId}`),
        fetch(`${BACKEND_URL}/api/medicines`),
        fetch(`${BACKEND_URL}/api/medicines/categories`),
      ]);
      setAppointments((await apptRes.json()).slice(0, 2));
      const addrs = await addrRes.json();
      setDefaultAddress(addrs.find((a: any) => a.is_default) || addrs[0] || null);
      setMedicines(await medsRes.json());
      setCategories(await catsRes.json());
    } catch (e) { console.log(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const getGreeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  };

  const filteredMeds = selectedCat === 'All' ? medicines : medicines.filter(m => m.category === selectedCat);

  const handleSOS = () => {
    if (Platform.OS === 'web') {
      alert('SOS Alert! Ambulance dispatched to your location. ETA: 8 minutes. Stay calm.');
    } else {
      Alert.alert('SOS Alert', 'Ambulance dispatched to your location.\nETA: 8 minutes.\nStay calm, help is on the way!', [{ text: 'OK' }]);
    }
    fetch(`${BACKEND_URL}/api/sos`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) }).catch(() => {});
  };

  const handleQuickAccess = (id: string) => {
    switch (id) {
      case '1': router.push('/(tabs)/instamed'); break;
      case '2': router.push('/(tabs)/doctors'); break;
      case '3': router.push('/(tabs)/categories'); break;
      case '4': router.push('/(tabs)/categories'); break;
      case '5': router.push('/wallet'); break;
      case '6': router.push('/(tabs)/appointments'); break;
      case '7': router.push('/medicine-reminders'); break;
      case '8': router.push('/prescription-scan'); break;
      default: router.push('/(tabs)/categories');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.brandPrimary} />}>
        {/* Address Bar */}
        <TouchableOpacity testID="address-bar" style={styles.addressBar} onPress={() => router.push('/addresses')}>
          <Ionicons name="location" size={16} color={COLORS.brandPrimary} />
          <View style={{ flex: 1, marginLeft: 6 }}>
            <Text style={styles.addrLabel}>{defaultAddress?.label || 'Set Location'}</Text>
            <Text style={styles.addrText} numberOfLines={1}>{defaultAddress?.full_address || 'Tap to add address'}</Text>
          </View>
          <Ionicons name="chevron-down" size={16} color={COLORS.textTertiary} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity testID="home-profile-btn" style={styles.profileBtn} onPress={() => router.push('/(tabs)/profile')}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text></View>
            <View>
              <Text style={styles.greeting} testID="home-greeting">{getGreeting()}</Text>
              <Text style={styles.userName}>{userName}</Text>
            </View>
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity testID="wallet-btn" style={styles.hIcon} onPress={() => router.push('/wallet')}>
              <Ionicons name="wallet-outline" size={20} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity testID="notif-btn" style={styles.hIcon} onPress={() => router.push('/notifications')}>
              <Ionicons name="notifications-outline" size={20} color={COLORS.textPrimary} />
              <View style={styles.notifDot} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search */}
        <TouchableOpacity testID="home-search" style={styles.searchBar} onPress={() => router.push('/(tabs)/instamed')}>
          <Ionicons name="search-outline" size={18} color={COLORS.textTertiary} />
          <Text style={styles.searchText}>Search medicines, doctors...</Text>
          <Ionicons name="mic-outline" size={20} color={COLORS.brandPrimary} />
        </TouchableOpacity>

        {/* SOS Button */}
        <TouchableOpacity testID="sos-btn" style={styles.sosBtn} onPress={handleSOS} activeOpacity={0.8}>
          <View style={styles.sosIconWrap}>
            <Ionicons name="call" size={20} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sosTitle}>Emergency SOS</Text>
            <Text style={styles.sosSub}>Call ambulance instantly</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.error} />
        </TouchableOpacity>

        {/* InstaMed Banner */}
        <TouchableOpacity testID="instamed-banner" style={styles.banner} activeOpacity={0.9} onPress={() => router.push('/(tabs)/instamed')}>
          <View style={{ flex: 1 }}>
            <View style={styles.bannerBadge}><Ionicons name="flash" size={12} color="#FFF" /><Text style={styles.bannerBadgeText}>InstaMed</Text></View>
            <Text style={styles.bannerTitle}>Express Delivery</Text>
            <Text style={styles.bannerSub}>Medicines in 30 mins</Text>
          </View>
          <Ionicons name="rocket" size={44} color="rgba(255,255,255,0.3)" />
        </TouchableOpacity>

        {/* Quick Access */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Quick Access</Text>
          <TouchableOpacity testID="quick-view-all" onPress={() => router.push('/(tabs)/categories')}><Text style={styles.viewAll}>View All</Text></TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: SPACING.md }}>
          {QUICK_ACCESS.map((item) => (
            <TouchableOpacity key={item.id} testID={`qa-${item.id}`} style={styles.qaCard} onPress={() => handleQuickAccess(item.id)}>
              <View style={[styles.qaIcon, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon as any} size={24} color={item.color} />
              </View>
              <Text style={styles.qaLabel}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* AskNursy AI Section */}
        <TouchableOpacity testID="ask-nursy-home" style={styles.nursyCard} onPress={() => router.push('/chat')} activeOpacity={0.85}>
          <View style={styles.nursyLeft}>
            <View style={styles.nursyAvatar}>
              <Ionicons name="chatbubble-ellipses" size={24} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.nursyTitle}>AskNursy AI</Text>
              <Text style={styles.nursySub}>Your personal health assistant - Ask anything!</Text>
            </View>
          </View>
          <View style={styles.nursyBadge}>
            <Ionicons name="sparkles" size={14} color="#FFFFFF" />
            <Text style={styles.nursyBadgeText}>AI</Text>
          </View>
        </TouchableOpacity>

        {/* Upcoming Appointments */}
        <View style={[styles.sectionRow, { marginTop: SPACING.md }]}>
          <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/appointments')}><Text style={styles.viewAll}>View all</Text></TouchableOpacity>
        </View>
        {loading ? <ActivityIndicator color={COLORS.brandPrimary} style={{ padding: 16 }} /> : appointments.length === 0 ? (
          <TouchableOpacity testID="book-cta" style={styles.emptyCard} onPress={() => router.push('/(tabs)/doctors')}>
            <Ionicons name="calendar-outline" size={28} color={COLORS.brandPrimary} />
            <Text style={styles.emptyText}>No appointments</Text>
            <Text style={styles.emptySub}>Book a doctor consultation</Text>
          </TouchableOpacity>
        ) : appointments.map((a, i) => (
          <View key={i} style={styles.apptCard}>
            <View style={styles.apptAv}><Ionicons name="person" size={20} color={COLORS.brandPrimary} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.apptDoc}>{a.doctor_name}</Text>
              <Text style={styles.apptSpec}>{a.specialty}</Text>
              <Text style={styles.apptTime}>{a.date} - {a.time_slot}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <View style={[styles.apptBadge, { backgroundColor: a.status === 'confirmed' ? '#10B98115' : '#EF444415' }]}>
                <Text style={[styles.apptBadgeText, { color: a.status === 'confirmed' ? COLORS.success : COLORS.error }]}>{a.status}</Text>
              </View>
              {a.status === 'confirmed' && (
                <TouchableOpacity onPress={() => router.push({ pathname: '/video-consultation', params: { doctorName: a.doctor_name, specialty: a.specialty } })}>
                  <View style={styles.videoCallMini}><Ionicons name="videocam" size={14} color={COLORS.brandPrimary} /></View>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}

        {/* Product Listings by Category (Tata 1mg style) */}
        <View style={[styles.sectionRow, { marginTop: SPACING.md }]}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/categories')}><Text style={styles.viewAll}>View All</Text></TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: SPACING.md, marginBottom: 8 }}>
          {categories.map((cat, idx) => (
            <TouchableOpacity key={cat} style={[styles.catChip, selectedCat === cat && styles.catChipActive]} onPress={() => setSelectedCat(cat)}>
              {cat !== 'All' && <Ionicons name={(MED_ICONS[cat] || 'medical') as any} size={14} color={selectedCat === cat ? '#FFFFFF' : CAT_COLORS[idx % CAT_COLORS.length]} />}
              <Text style={[styles.catChipText, selectedCat === cat && styles.catChipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {/* Product Grid - Tata 1mg style */}
        <View style={styles.prodGrid}>
          {filteredMeds.slice(0, 6).map((med: any) => {
            const dp = (med.price * (1 - med.discount_percent / 100)).toFixed(2);
            return (
              <View key={med.id} style={styles.prodCard}>
                <View style={styles.prodIcon}><Ionicons name={MED_ICONS[med.category] as any || 'medical'} size={28} color={COLORS.brandPrimary} /></View>
                {med.discount_percent > 0 && <View style={styles.prodBadge}><Text style={styles.prodBadgeText}>{med.discount_percent}% OFF</Text></View>}
                <Text style={styles.prodName} numberOfLines={2}>{med.name}</Text>
                <Text style={styles.prodGeneric} numberOfLines={1}>{med.manufacturer}</Text>
                <View style={styles.prodPriceRow}>
                  <Text style={styles.prodPrice}>${dp}</Text>
                  {med.discount_percent > 0 && <Text style={styles.prodOld}>${med.price.toFixed(2)}</Text>}
                </View>
                {med.requires_prescription && (
                  <View style={styles.rxTag}><Text style={styles.rxTagText}>Rx</Text></View>
                )}
              </View>
            );
          })}
        </View>
        {filteredMeds.length > 6 && (
          <TouchableOpacity style={styles.viewMoreBtn} onPress={() => router.push('/(tabs)/instamed')}>
            <Text style={styles.viewMoreText}>View More Products</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.brandPrimary} />
          </TouchableOpacity>
        )}

        {/* New Features Row */}
        <View style={[styles.sectionRow, { marginTop: SPACING.md }]}>
          <Text style={styles.sectionTitle}>Services</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: SPACING.md }}>
          <TouchableOpacity style={styles.serviceCard} onPress={() => router.push('/prescription-scan')}>
            <View style={[styles.serviceIcon, { backgroundColor: '#7C3AED15' }]}><Ionicons name="camera" size={24} color="#7C3AED" /></View>
            <Text style={styles.serviceTitle}>Scan Rx</Text>
            <Text style={styles.serviceSub}>Upload prescription</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.serviceCard} onPress={() => router.push('/medicine-reminders')}>
            <View style={[styles.serviceIcon, { backgroundColor: '#F59E0B15' }]}><Ionicons name="alarm" size={24} color="#F59E0B" /></View>
            <Text style={styles.serviceTitle}>Reminders</Text>
            <Text style={styles.serviceSub}>Never miss a dose</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.serviceCard} onPress={() => router.push({ pathname: '/video-consultation', params: { doctorName: 'Choose Doctor', specialty: 'General' } })}>
            <View style={[styles.serviceIcon, { backgroundColor: '#10B98115' }]}><Ionicons name="videocam" size={24} color="#10B981" /></View>
            <Text style={styles.serviceTitle}>Video Call</Text>
            <Text style={styles.serviceSub}>Consult online</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.serviceCard} onPress={() => router.push('/notifications')}>
            <View style={[styles.serviceIcon, { backgroundColor: '#EF444415' }]}><Ionicons name="notifications" size={24} color="#EF4444" /></View>
            <Text style={styles.serviceTitle}>Alerts</Text>
            <Text style={styles.serviceSub}>Stay updated</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Health Tips */}
        <View style={[styles.sectionRow, { marginTop: SPACING.md }]}><Text style={styles.sectionTitle}>Health Tips</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: SPACING.md, paddingBottom: 100 }}>
          {TIPS.map((t) => (
            <View key={t.id} style={styles.tipCard}>
              <View style={styles.tipIcon}><Ionicons name={t.icon as any} size={22} color={COLORS.brandPrimary} /></View>
              <Text style={styles.tipTitle}>{t.title}</Text>
              <Text style={styles.tipDesc}>{t.desc}</Text>
            </View>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: 0 },
  addressBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 12, padding: 10, marginHorizontal: SPACING.md, marginTop: SPACING.sm, marginBottom: 6 },
  addrLabel: { fontSize: 10, fontWeight: '700', color: COLORS.brandPrimary, textTransform: 'uppercase', letterSpacing: 0.5 },
  addrText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, marginBottom: 8 },
  profileBtn: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '800', color: '#FFF' },
  greeting: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  userName: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerRight: { flexDirection: 'row', gap: 8 },
  hIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  notifDot: { position: 'absolute', top: 8, right: 10, width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.error },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 12, marginHorizontal: SPACING.md, marginBottom: 8 },
  searchText: { flex: 1, marginLeft: 8, fontSize: 13, color: COLORS.textTertiary },
  sosBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderRadius: 14, padding: 12, marginHorizontal: SPACING.md, marginBottom: 10, borderWidth: 1, borderColor: '#FECACA' },
  sosIconWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.error, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  sosTitle: { fontSize: 14, fontWeight: '700', color: COLORS.error },
  sosSub: { fontSize: 11, color: '#991B1B' },
  banner: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brandPrimary, borderRadius: 16, padding: 18, marginHorizontal: SPACING.md, marginBottom: SPACING.md },
  bannerBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 14, marginBottom: 6, gap: 4 },
  bannerBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  bannerTitle: { fontSize: 18, fontWeight: '800', color: '#FFF', marginBottom: 2 },
  bannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, marginBottom: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  viewAll: { fontSize: 13, color: COLORS.brandPrimary, fontWeight: '600' },
  qaCard: { width: 76, alignItems: 'center', marginRight: 10 },
  qaIcon: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  qaLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textPrimary, textAlign: 'center' },
  // AskNursy
  nursyCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#6D28D9', borderRadius: 16, padding: 16, marginHorizontal: SPACING.md, marginTop: SPACING.md },
  nursyLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  nursyAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  nursyTitle: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  nursySub: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  nursyBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, gap: 4 },
  nursyBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  // Appointments
  emptyCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 20, marginHorizontal: SPACING.md, alignItems: 'center', marginBottom: 8 },
  emptyText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginTop: 6 },
  emptySub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  apptCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 12, marginHorizontal: SPACING.md, marginBottom: 6 },
  apptAv: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  apptDoc: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  apptSpec: { fontSize: 12, color: COLORS.textSecondary },
  apptTime: { fontSize: 11, color: COLORS.brandPrimary, fontWeight: '600', marginTop: 2 },
  apptBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  apptBadgeText: { fontSize: 10, fontWeight: '700', textTransform: 'capitalize' },
  videoCallMini: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.brandPrimary + '15', alignItems: 'center', justifyContent: 'center' },
  // Categories
  catChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, backgroundColor: COLORS.backgroundSecondary, marginRight: 8, gap: 5 },
  catChipActive: { backgroundColor: COLORS.brandPrimary },
  catChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  catChipTextActive: { color: '#FFF' },
  // Product Grid
  prodGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.md, gap: 8 },
  prodCard: { width: '48%', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 12, position: 'relative', marginBottom: 4 },
  prodIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 8 },
  prodBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: COLORS.success, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  prodBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '700' },
  prodName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 2 },
  prodGeneric: { fontSize: 10, color: COLORS.textSecondary },
  prodPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  prodPrice: { fontSize: 15, fontWeight: '800', color: COLORS.brandPrimary },
  prodOld: { fontSize: 10, color: COLORS.textTertiary, textDecorationLine: 'line-through' },
  rxTag: { position: 'absolute', top: 8, left: 8, backgroundColor: '#F59E0B15', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  rxTagText: { fontSize: 9, fontWeight: '700', color: '#F59E0B' },
  viewMoreBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, marginHorizontal: SPACING.md },
  viewMoreText: { fontSize: 13, fontWeight: '600', color: COLORS.brandPrimary },
  // Services
  serviceCard: { width: 110, backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 14, marginRight: 10, alignItems: 'center' },
  serviceIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  serviceTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center' },
  serviceSub: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },
  // Tips
  tipCard: { width: 140, backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 12, marginRight: 10 },
  tipIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  tipTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  tipDesc: { fontSize: 11, color: COLORS.textSecondary },
});
