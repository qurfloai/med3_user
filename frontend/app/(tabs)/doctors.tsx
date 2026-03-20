import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  TextInput, ActivityIndicator, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../../constants/theme';

const SPEC_ICONS: Record<string, string> = {
  'General Physician': 'medkit',
  'Cardiologist': 'heart',
  'Dermatologist': 'color-palette',
  'Pediatrician': 'happy',
  'Orthopedic': 'body',
  'Gynecologist': 'female',
  'Neurologist': 'git-network',
  'All': 'grid',
};

export default function DoctorsScreen() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDoctors = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedSpecialty !== 'All') params.append('specialty', selectedSpecialty);
      const res = await fetch(`${BACKEND_URL}/api/doctors?${params}`);
      const data = await res.json();
      setDoctors(data);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  const fetchSpecialties = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/doctors/specialties`);
      const data = await res.json();
      setSpecialties(data);
    } catch (e) { console.log(e); }
  };

  useEffect(() => { fetchSpecialties(); }, []);
  useEffect(() => { setLoading(true); fetchDoctors(); }, [searchQuery, selectedSpecialty]);

  const renderDoctor = ({ item }: { item: any }) => (
    <TouchableOpacity
      testID={`doctor-card-${item.id}`}
      style={styles.docCard}
      activeOpacity={0.85}
      onPress={() => router.push({ pathname: '/book-appointment', params: { doctorId: item.id, doctorName: item.name, specialty: item.specialty, fee: item.consultation_fee.toString(), slots: JSON.stringify(item.available_slots) } })}
    >
      <View style={styles.docAvatar}>
        <Text style={styles.docInitials}>{item.name.split(' ').slice(0, 2).map((n: string) => n[0]).join('')}</Text>
      </View>
      <View style={styles.docInfo}>
        <Text style={styles.docName}>{item.name}</Text>
        <Text style={styles.docSpecialty}>{item.specialty}</Text>
        <View style={styles.docMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="star" size={12} color={COLORS.accent} />
            <Text style={styles.metaText}>{item.rating}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{item.experience_years}y exp</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={12} color={COLORS.textSecondary} />
            <Text style={styles.metaText} numberOfLines={1}>{item.hospital}</Text>
          </View>
        </View>
      </View>
      <View style={styles.docRight}>
        <Text style={styles.docFee}>${item.consultation_fee}</Text>
        <TouchableOpacity
          testID={`book-btn-${item.id}`}
          style={styles.bookBtn}
          onPress={() => router.push({ pathname: '/book-appointment', params: { doctorId: item.id, doctorName: item.name, specialty: item.specialty, fee: item.consultation_fee.toString(), slots: JSON.stringify(item.available_slots) } })}
        >
          <Text style={styles.bookBtnText}>Book</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Find Doctors</Text>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchInput}>
          <Ionicons name="search-outline" size={20} color={COLORS.textTertiary} />
          <TextInput
            testID="doctor-search-input"
            style={styles.searchText}
            placeholder="Search doctors..."
            placeholderTextColor={COLORS.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.specScroll} contentContainerStyle={{ paddingRight: 16 }}>
        {specialties.map((spec) => (
          <TouchableOpacity
            key={spec}
            testID={`specialty-${spec}`}
            style={[styles.specChip, selectedSpecialty === spec && styles.specChipActive]}
            onPress={() => setSelectedSpecialty(spec)}
          >
            <Ionicons name={SPEC_ICONS[spec] as any || 'grid'} size={14} color={selectedSpecialty === spec ? '#FFFFFF' : COLORS.brandPrimary} />
            <Text style={[styles.specText, selectedSpecialty === spec && styles.specTextActive]}>{spec}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.brandPrimary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          testID="doctor-list"
          data={doctors}
          renderItem={renderDoctor}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: SPACING.md, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="people" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyText}>No doctors found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  title: { fontSize: FONT_SIZES.h2, fontWeight: '800', color: COLORS.textPrimary },
  searchRow: { paddingHorizontal: SPACING.md, marginBottom: SPACING.sm },
  searchInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.md, paddingHorizontal: SPACING.md, height: 48 },
  searchText: { flex: 1, marginLeft: 8, fontSize: FONT_SIZES.bodySm, color: COLORS.textPrimary },
  specScroll: { paddingLeft: SPACING.md, marginBottom: SPACING.sm, maxHeight: 44 },
  specChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8, gap: 6 },
  specChipActive: { backgroundColor: COLORS.brandPrimary },
  specText: { fontSize: FONT_SIZES.bodySm, color: COLORS.brandPrimary, fontWeight: '600' },
  specTextActive: { color: '#FFFFFF' },
  docCard: { flexDirection: 'row', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  docAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  docInitials: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.brandPrimary },
  docInfo: { flex: 1 },
  docName: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary },
  docSpecialty: { fontSize: FONT_SIZES.bodySm, color: COLORS.brandPrimary, fontWeight: '500', marginTop: 2 },
  docMeta: { flexDirection: 'row', marginTop: 6, gap: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { fontSize: 11, color: COLORS.textSecondary },
  docRight: { alignItems: 'flex-end', justifyContent: 'space-between' },
  docFee: { fontSize: FONT_SIZES.bodyMd, fontWeight: '800', color: COLORS.brandPrimary },
  bookBtn: { backgroundColor: COLORS.brandPrimary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20, marginTop: 8 },
  bookBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: FONT_SIZES.bodyMd, color: COLORS.textSecondary, marginTop: 12 },
});
