import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../../constants/theme';

const CAT_COLORS = ['#7C3AED', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#EC4899', '#8B5CF6', '#06B6D4'];
const CAT_ICONS: Record<string, string> = {
  'Pain Relief': 'bandage', 'Antibiotics': 'shield-checkmark', 'Allergy': 'flower',
  'Digestive Health': 'nutrition', 'Diabetes': 'pulse', 'Vitamins': 'sunny', 'Heart Health': 'heart',
};

const HEALTH_CATEGORIES = [
  { id: 'medicine', title: 'Medicines', icon: 'medkit', color: '#7C3AED', desc: 'Order medicines online' },
  { id: 'doctors', title: 'Doctors', icon: 'people', color: '#10B981', desc: 'Consult specialists' },
  { id: 'lab', title: 'Lab Tests', icon: 'flask', color: '#F59E0B', desc: 'Book diagnostic tests' },
  { id: 'wellness', title: 'Wellness', icon: 'fitness', color: '#EC4899', desc: 'Health & wellness products' },
  { id: 'devices', title: 'Devices', icon: 'hardware-chip', color: '#3B82F6', desc: 'Health monitoring devices' },
  { id: 'personal', title: 'Personal Care', icon: 'body', color: '#06B6D4', desc: 'Skincare & hygiene' },
  { id: 'baby', title: 'Baby Care', icon: 'happy', color: '#8B5CF6', desc: 'Products for babies' },
  { id: 'nutrition', title: 'Nutrition', icon: 'leaf', color: '#10B981', desc: 'Supplements & proteins' },
];

export default function CategoriesScreen() {
  const router = useRouter();
  const [medCategories, setMedCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/instamed/categories`);
        setMedCategories(await res.json());
      } catch (e) { console.log(e); }
      finally { setLoading(false); }
    };
    fetchCats();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Categories</Text>
        <Text style={styles.subtitle}>Browse health products & services</Text>

        {/* Main Categories */}
        <View style={styles.mainGrid}>
          {HEALTH_CATEGORIES.map((cat, i) => (
            <TouchableOpacity key={cat.id} testID={`cat-${cat.id}`} style={styles.mainCard} onPress={() => router.push('/(tabs)/pharmacy')} activeOpacity={0.8}>
              <View style={[styles.mainIcon, { backgroundColor: cat.color + '15' }]}>
                <Ionicons name={cat.icon as any} size={28} color={cat.color} />
              </View>
              <Text style={styles.mainTitle}>{cat.title}</Text>
              <Text style={styles.mainDesc}>{cat.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Medicine Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Medicine Categories</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/pharmacy')}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>
        {loading ? (
          <ActivityIndicator color={COLORS.brandPrimary} style={{ padding: 20 }} />
        ) : (
          medCategories.map((cat: any, i: number) => (
            <TouchableOpacity key={cat.name} testID={`med-cat-${cat.name}`} style={styles.medCatCard} onPress={() => router.push('/(tabs)/pharmacy')} activeOpacity={0.8}>
              <View style={[styles.medCatIcon, { backgroundColor: (CAT_COLORS[i % CAT_COLORS.length]) + '15' }]}>
                <Ionicons name={CAT_ICONS[cat.name] as any || 'medical'} size={24} color={CAT_COLORS[i % CAT_COLORS.length]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.medCatName}>{cat.name}</Text>
                <Text style={styles.medCatCount}>{cat.count} products available</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textTertiary} />
            </TouchableOpacity>
          ))
        )}

        {/* Quick Links */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Links</Text>
        </View>
        <View style={styles.quickLinks}>
          {[
            { title: 'Upload Prescription', icon: 'camera', color: '#7C3AED' },
            { title: 'Order with Rx', icon: 'document-attach', color: '#10B981' },
            { title: 'Health Packages', icon: 'gift', color: '#F59E0B' },
            { title: 'COVID Essentials', icon: 'shield', color: '#EF4444' },
          ].map((link, i) => (
            <TouchableOpacity key={i} style={styles.quickLink}>
              <View style={[styles.quickLinkIcon, { backgroundColor: link.color + '15' }]}>
                <Ionicons name={link.icon as any} size={22} color={link.color} />
              </View>
              <Text style={styles.quickLinkText}>{link.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4, marginBottom: SPACING.lg },
  mainGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: SPACING.lg },
  mainCard: { width: '47%', backgroundColor: COLORS.backgroundSecondary, borderRadius: 18, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  mainIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  mainTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  mainDesc: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  sectionTitle: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary },
  viewAll: { fontSize: 13, color: COLORS.brandPrimary, fontWeight: '600' },
  medCatCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 14, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  medCatIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  medCatName: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  medCatCount: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  quickLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  quickLink: { width: '47%', flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 14, gap: 10 },
  quickLinkIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  quickLinkText: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, flex: 1 },
});
