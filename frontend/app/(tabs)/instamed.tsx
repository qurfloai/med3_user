import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, FlatList, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../../constants/theme';

const BANNERS = [
  { id: '1', title: 'Flat 30% OFF', subtitle: 'On all vitamins & supplements', color: '#7C3AED', icon: 'sunny' },
  { id: '2', title: 'Free Delivery', subtitle: 'On orders above $25', color: '#10B981', icon: 'bicycle' },
  { id: '3', title: 'First Order', subtitle: 'Extra 15% discount', color: '#F59E0B', icon: 'gift' },
];

const MED_ICONS: Record<string, string> = {
  'Pain Relief': 'bandage', 'Antibiotics': 'shield-checkmark', 'Allergy': 'flower',
  'Digestive Health': 'nutrition', 'Diabetes': 'pulse', 'Vitamins': 'sunny', 'Heart Health': 'heart',
};

export default function InstamedScreen() {
  const router = useRouter();
  const [deals, setDeals] = useState<any[]>([]);
  const [bestsellers, setBestsellers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bannerIdx, setBannerIdx] = useState(0);

  const fetchData = async () => {
    try {
      const [dealsRes, bestRes, catRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/instamed/deals`),
        fetch(`${BACKEND_URL}/api/instamed/bestsellers`),
        fetch(`${BACKEND_URL}/api/instamed/categories`),
      ]);
      setDeals(await dealsRes.json());
      setBestsellers(await bestRes.json());
      setCategories(await catRes.json());
    } catch (e) { console.log(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { const t = setInterval(() => setBannerIdx(i => (i + 1) % BANNERS.length), 4000); return () => clearInterval(t); }, []);

  const addToCart = async (med: any) => {
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      const cartRes = await fetch(`${BACKEND_URL}/api/cart?user_id=${userId}`);
      const cart = await cartRes.json();
      const items = cart.items || [];
      const existing = items.find((i: any) => i.medicine_id === med.id);
      if (existing) { existing.quantity += 1; } else {
        items.push({ medicine_id: med.id, name: med.name, price: med.price, quantity: 1, image_url: '' });
      }
      await fetch(`${BACKEND_URL}/api/cart`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, items }),
      });
    } catch (e) { console.log(e); }
  };

  const banner = BANNERS[bannerIdx];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.brandPrimary} />}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <View style={styles.logoRow}>
              <Ionicons name="flash" size={22} color={COLORS.brandPrimary} />
              <Text style={styles.title}>InstaMed</Text>
            </View>
            <Text style={styles.subtitle}>Express Medicine Delivery</Text>
          </View>
          <TouchableOpacity testID="instamed-cart-btn" style={styles.cartBtn} onPress={() => router.push('/cart')}>
            <Ionicons name="cart-outline" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={20} color={COLORS.textTertiary} />
          <TextInput testID="instamed-search" style={styles.searchInput} placeholder="Search medicines, health products..." placeholderTextColor={COLORS.textTertiary} value={searchQuery} onChangeText={setSearchQuery} />
          <TouchableOpacity style={styles.micBtn}>
            <Ionicons name="mic-outline" size={20} color={COLORS.brandPrimary} />
          </TouchableOpacity>
        </View>

        {/* Banner Carousel */}
        <TouchableOpacity testID="instamed-banner" style={[styles.bannerCard, { backgroundColor: banner.color }]} activeOpacity={0.9}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>{banner.title}</Text>
            <Text style={styles.bannerSub}>{banner.subtitle}</Text>
            <View style={styles.bannerCta}>
              <Text style={styles.bannerCtaText}>Shop Now</Text>
            </View>
          </View>
          <Ionicons name={banner.icon as any} size={56} color="rgba(255,255,255,0.3)" />
        </TouchableOpacity>
        <View style={styles.dotsRow}>
          {BANNERS.map((_, i) => <View key={i} style={[styles.dot, i === bannerIdx && styles.dotActive]} />)}
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: SPACING.md }}>
          {categories.map((cat: any, i: number) => (
            <TouchableOpacity key={i} testID={`instamed-cat-${cat.name}`} style={styles.catCard} onPress={() => router.push('/(tabs)/pharmacy')}>
              <View style={styles.catIcon}>
                <Ionicons name={cat.icon as any || 'medical'} size={28} color={COLORS.brandPrimary} />
              </View>
              <Text style={styles.catName}>{cat.name}</Text>
              <Text style={styles.catCount}>{cat.count} items</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Flash Deals */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Flash Deals</Text>
          <View style={styles.flashBadge}>
            <Ionicons name="flash" size={14} color="#FFFFFF" />
            <Text style={styles.flashText}>Limited Time</Text>
          </View>
        </View>
        {loading ? <ActivityIndicator color={COLORS.brandPrimary} style={{ padding: 20 }} /> : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: SPACING.md }}>
            {deals.map((med: any) => (
              <View key={med.id} style={styles.dealCard}>
                <View style={styles.dealIcon}>
                  <Ionicons name={MED_ICONS[med.category] as any || 'medical'} size={32} color={COLORS.brandPrimary} />
                </View>
                <View style={styles.dealBadge}>
                  <Text style={styles.dealBadgeText}>{med.discount_percent}% OFF</Text>
                </View>
                <Text style={styles.dealName} numberOfLines={2}>{med.name}</Text>
                <Text style={styles.dealGeneric}>{med.generic_name}</Text>
                <View style={styles.dealPriceRow}>
                  <Text style={styles.dealPrice}>${(med.price * (1 - med.discount_percent / 100)).toFixed(2)}</Text>
                  <Text style={styles.dealOldPrice}>${med.price.toFixed(2)}</Text>
                </View>
                <TouchableOpacity testID={`deal-add-${med.id}`} style={styles.dealAddBtn} onPress={() => addToCart(med)}>
                  <Text style={styles.dealAddText}>Add to Cart</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Bestsellers */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top Selling</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/pharmacy')}><Text style={styles.viewAll}>See All</Text></TouchableOpacity>
        </View>
        {bestsellers.map((med: any) => (
          <TouchableOpacity key={med.id} testID={`bestseller-${med.id}`} style={styles.bestCard}>
            <View style={styles.bestIcon}>
              <Ionicons name={MED_ICONS[med.category] as any || 'medical'} size={26} color={COLORS.brandPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bestName}>{med.name}</Text>
              <Text style={styles.bestGeneric}>{med.manufacturer}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.bestPrice}>${(med.price * (1 - med.discount_percent / 100)).toFixed(2)}</Text>
              <TouchableOpacity testID={`best-add-${med.id}`} style={styles.bestAddBtn} onPress={() => addToCart(med)}>
                <Ionicons name="add" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, paddingTop: SPACING.sm },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  cartBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, marginHorizontal: SPACING.md, marginVertical: SPACING.sm, paddingHorizontal: 14, height: 48 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: COLORS.textPrimary },
  micBtn: { padding: 4 },
  bannerCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: SPACING.md, borderRadius: 20, padding: 20, marginBottom: 8 },
  bannerTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  bannerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  bannerCta: { backgroundColor: 'rgba(255,255,255,0.25)', alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginTop: 12 },
  bannerCtaText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: SPACING.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { width: 24, backgroundColor: COLORS.brandPrimary },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, marginBottom: SPACING.sm, marginTop: SPACING.sm },
  sectionTitle: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary },
  viewAll: { fontSize: 13, color: COLORS.brandPrimary, fontWeight: '600' },
  flashBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.error, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, gap: 4 },
  flashText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  catCard: { width: 100, backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 14, marginRight: 10, alignItems: 'center' },
  catIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  catName: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, textAlign: 'center' },
  catCount: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2 },
  dealCard: { width: 160, backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 14, marginRight: 10, position: 'relative' },
  dealIcon: { width: 60, height: 60, borderRadius: 16, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 8 },
  dealBadge: { position: 'absolute', top: 10, right: 10, backgroundColor: COLORS.error, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  dealBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  dealName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 2 },
  dealGeneric: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 6 },
  dealPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  dealPrice: { fontSize: 16, fontWeight: '800', color: COLORS.brandPrimary },
  dealOldPrice: { fontSize: 12, color: COLORS.textTertiary, textDecorationLine: 'line-through' },
  dealAddBtn: { backgroundColor: COLORS.brandPrimary, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  dealAddText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  bestCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 14, marginHorizontal: SPACING.md, marginBottom: 8 },
  bestIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  bestName: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  bestGeneric: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  bestPrice: { fontSize: 15, fontWeight: '700', color: COLORS.brandPrimary, marginBottom: 4 },
  bestAddBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
});
