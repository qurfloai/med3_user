import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../../constants/theme';

const MED_ICONS: Record<string, string> = {
  'Pain Relief': 'bandage',
  'Antibiotics': 'shield-checkmark',
  'Allergy': 'flower',
  'Digestive Health': 'nutrition',
  'Diabetes': 'pulse',
  'Vitamins': 'sunny',
  'Heart Health': 'heart',
  'All': 'grid',
};

export default function PharmacyScreen() {
  const router = useRouter();
  const [medicines, setMedicines] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isListening, setIsListening] = useState(false);

  const fetchMedicines = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory !== 'All') params.append('category', selectedCategory);
      const res = await fetch(`${BACKEND_URL}/api/medicines?${params}`);
      const data = await res.json();
      setMedicines(data);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  }, [searchQuery, selectedCategory]);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/medicines/categories`);
      const data = await res.json();
      setCategories(data);
    } catch (e) { console.log(e); }
  };

  useEffect(() => { fetchCategories(); }, []);
  useEffect(() => { setLoading(true); fetchMedicines(); }, [fetchMedicines]);

  const addToCart = async (med: any) => {
    try {
      const cartRes = await fetch(`${BACKEND_URL}/api/cart?user_id=default_user`);
      const cart = await cartRes.json();
      const items = cart.items || [];
      const existing = items.find((i: any) => i.medicine_id === med.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        items.push({ medicine_id: med.id, name: med.name, price: med.price, quantity: 1, image_url: '' });
      }
      await fetch(`${BACKEND_URL}/api/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 'default_user', items }),
      });
      router.push('/cart');
    } catch (e) { console.log(e); }
  };

  const toggleVoice = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTimeout(() => {
        setSearchQuery('Paracetamol');
        setIsListening(false);
      }, 2000);
    }
  };

  const renderMedicine = ({ item }: { item: any }) => {
    const discountedPrice = item.price * (1 - item.discount_percent / 100);
    return (
      <TouchableOpacity testID={`medicine-card-${item.id}`} style={styles.medCard} activeOpacity={0.85}>
        <View style={styles.medIconWrap}>
          <Ionicons name={MED_ICONS[item.category] as any || 'medical'} size={32} color={COLORS.brandPrimary} />
        </View>
        <View style={styles.medInfo}>
          <Text style={styles.medName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.medGeneric}>{item.generic_name}</Text>
          <View style={styles.medPriceRow}>
            <Text style={styles.medPrice}>${discountedPrice.toFixed(2)}</Text>
            {item.discount_percent > 0 && (
              <>
                <Text style={styles.medOrigPrice}>${item.price.toFixed(2)}</Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{item.discount_percent}% OFF</Text>
                </View>
              </>
            )}
          </View>
          {item.requires_prescription && (
            <View style={styles.rxBadge}>
              <Ionicons name="document-text" size={10} color={COLORS.warning} />
              <Text style={styles.rxText}>Prescription Required</Text>
            </View>
          )}
        </View>
        <TouchableOpacity testID={`add-to-cart-${item.id}`} style={styles.addBtn} onPress={() => addToCart(item)}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pharmacy</Text>
        <TouchableOpacity testID="cart-btn-pharmacy" style={styles.cartBtn} onPress={() => router.push('/cart')}>
          <Ionicons name="cart-outline" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchInput}>
          <Ionicons name="search-outline" size={20} color={COLORS.textTertiary} />
          <TextInput
            testID="pharmacy-search-input"
            style={styles.searchText}
            placeholder="Search medicines..."
            placeholderTextColor={COLORS.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          testID="voice-search-btn"
          style={[styles.voiceBtn, isListening && styles.voiceBtnActive]}
          onPress={toggleVoice}
        >
          <Ionicons name={isListening ? 'mic' : 'mic-outline'} size={22} color={isListening ? '#FFFFFF' : COLORS.brandPrimary} />
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={{ paddingRight: 16 }}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            testID={`category-${cat}`}
            style={[styles.catChip, selectedCategory === cat && styles.catChipActive]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Ionicons name={MED_ICONS[cat] as any || 'grid'} size={16} color={selectedCategory === cat ? '#FFFFFF' : COLORS.brandPrimary} />
            <Text style={[styles.catText, selectedCategory === cat && styles.catTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Medicine List */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.brandPrimary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          testID="medicine-list"
          data={medicines}
          renderItem={renderMedicine}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: SPACING.md, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="search" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyText}>No medicines found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  title: { fontSize: FONT_SIZES.h2, fontWeight: '800', color: COLORS.textPrimary },
  cartBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  searchRow: { flexDirection: 'row', paddingHorizontal: SPACING.md, marginBottom: SPACING.sm, gap: 10 },
  searchInput: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, height: 48, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  searchText: { flex: 1, marginLeft: 8, fontSize: FONT_SIZES.bodySm, color: COLORS.textPrimary },
  voiceBtn: { width: 48, height: 48, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  voiceBtnActive: { backgroundColor: COLORS.brandPrimary },
  catScroll: { paddingLeft: SPACING.md, marginBottom: SPACING.sm, maxHeight: 44 },
  catChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8, gap: 6 },
  catChipActive: { backgroundColor: COLORS.brandPrimary },
  catText: { fontSize: FONT_SIZES.bodySm, color: COLORS.brandPrimary, fontWeight: '600' },
  catTextActive: { color: '#FFFFFF' },
  medCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  medIconWrap: { width: 56, height: 56, borderRadius: 16, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  medInfo: { flex: 1 },
  medName: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary },
  medGeneric: { fontSize: FONT_SIZES.caption, color: COLORS.textSecondary, marginTop: 2 },
  medPriceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 },
  medPrice: { fontSize: FONT_SIZES.bodyMd, fontWeight: '800', color: COLORS.brandPrimary },
  medOrigPrice: { fontSize: FONT_SIZES.caption, color: COLORS.textTertiary, textDecorationLine: 'line-through' },
  discountBadge: { backgroundColor: '#10B98115', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  discountText: { fontSize: 10, fontWeight: '700', color: COLORS.success },
  rxBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  rxText: { fontSize: 10, color: COLORS.warning, fontWeight: '600' },
  addBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: FONT_SIZES.bodyMd, color: COLORS.textSecondary, marginTop: 12 },
});
