import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Alert, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING } from '../constants/theme';

export default function PrescriptionScanScreen() {
  const router = useRouter();
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [medicines, setMedicines] = useState<any[]>([]);

  const handleScan = () => {
    setScanning(true);
    // Simulate OCR scan
    setTimeout(() => {
      setMedicines([
        { name: 'Paracetamol 500mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '5 days' },
        { name: 'Amoxicillin 250mg', dosage: '1 capsule', frequency: 'Three times daily', duration: '7 days' },
        { name: 'Cetirizine 10mg', dosage: '1 tablet', frequency: 'Once daily', duration: '10 days' },
      ]);
      setScanning(false);
      setScanned(true);
    }, 2500);
  };

  const handleOrderAll = () => {
    const msg = 'All medicines added to cart!';
    if (Platform.OS === 'web') { alert(msg); } else { Alert.alert('Success', msg); }
    router.push('/cart');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Prescription Scan</Text>
          <View style={{ width: 44 }} />
        </View>

        {!scanned ? (
          <View style={styles.scanArea}>
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
              {scanning ? (
                <View style={styles.scanningOverlay}>
                  <ActivityIndicator size="large" color={COLORS.brandPrimary} />
                  <Text style={styles.scanningText}>Scanning prescription...</Text>
                  <Text style={styles.scanningHint}>AI analyzing your prescription</Text>
                </View>
              ) : (
                <View style={styles.scanPlaceholder}>
                  <Ionicons name="document-text" size={64} color={COLORS.textTertiary} />
                  <Text style={styles.placeholderText}>Place prescription here</Text>
                </View>
              )}
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.actionBtn} onPress={handleScan}>
                <View style={styles.actionIcon}><Ionicons name="camera" size={24} color="#FFFFFF" /></View>
                <Text style={styles.actionLabel}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={handleScan}>
                <View style={[styles.actionIcon, { backgroundColor: '#10B981' }]}><Ionicons name="image" size={24} color="#FFFFFF" /></View>
                <Text style={styles.actionLabel}>Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={handleScan}>
                <View style={[styles.actionIcon, { backgroundColor: '#F59E0B' }]}><Ionicons name="document" size={24} color="#FFFFFF" /></View>
                <Text style={styles.actionLabel}>Upload</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.infoCard}>
              <Ionicons name="information-circle" size={20} color={COLORS.brandPrimary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>How it works</Text>
                <Text style={styles.infoDesc}>Take a photo or upload your prescription. Our AI will extract medicine details and help you order them instantly.</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.resultsArea}>
            <View style={styles.successBanner}>
              <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
              <Text style={styles.successText}>Prescription scanned successfully!</Text>
            </View>

            <Text style={styles.resultTitle}>Detected Medicines</Text>
            {medicines.map((med, i) => (
              <View key={i} style={styles.medCard}>
                <View style={styles.medIcon}>
                  <Ionicons name="medkit" size={20} color={COLORS.brandPrimary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.medName}>{med.name}</Text>
                  <Text style={styles.medDosage}>{med.dosage} - {med.frequency}</Text>
                  <Text style={styles.medDuration}>Duration: {med.duration}</Text>
                </View>
                <TouchableOpacity style={styles.medAddBtn}>
                  <Ionicons name="add" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity style={styles.orderAllBtn} onPress={handleOrderAll}>
              <Ionicons name="cart" size={20} color="#FFFFFF" />
              <Text style={styles.orderAllText}>Order All Medicines</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.rescanBtn} onPress={() => { setScanned(false); setMedicines([]); }}>
              <Ionicons name="refresh" size={18} color={COLORS.brandPrimary} />
              <Text style={styles.rescanText}>Scan Another Prescription</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  scanArea: { paddingHorizontal: SPACING.md },
  scanFrame: { height: 300, backgroundColor: COLORS.backgroundSecondary, borderRadius: 20, borderWidth: 2, borderColor: COLORS.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', marginBottom: 20, position: 'relative', overflow: 'hidden' },
  corner: { position: 'absolute', width: 30, height: 30, borderColor: COLORS.brandPrimary, borderWidth: 3 },
  cornerTL: { top: 10, left: 10, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 8 },
  cornerTR: { top: 10, right: 10, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 8 },
  cornerBL: { bottom: 10, left: 10, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 8 },
  cornerBR: { bottom: 10, right: 10, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 8 },
  scanningOverlay: { alignItems: 'center', gap: 12 },
  scanningText: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  scanningHint: { fontSize: 12, color: COLORS.textSecondary },
  scanPlaceholder: { alignItems: 'center', gap: 8 },
  placeholderText: { fontSize: 14, color: COLORS.textTertiary, fontWeight: '500' },
  actionRow: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginBottom: 20 },
  actionBtn: { alignItems: 'center', gap: 6 },
  actionIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  infoCard: { flexDirection: 'row', backgroundColor: COLORS.brandPrimary + '10', borderRadius: 14, padding: 14, gap: 10 },
  infoTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  infoDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2, lineHeight: 18 },
  resultsArea: { paddingHorizontal: SPACING.md },
  successBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#10B981', borderRadius: 14, padding: 14, gap: 10, marginBottom: 16 },
  successText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  resultTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12 },
  medCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 14, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  medIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.brandPrimary + '15', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  medName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  medDosage: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  medDuration: { fontSize: 11, color: COLORS.brandPrimary, fontWeight: '600', marginTop: 2 },
  medAddBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  orderAllBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.brandPrimary, borderRadius: 16, height: 52, gap: 8, marginTop: 8, marginBottom: 12 },
  orderAllText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  rescanBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 12 },
  rescanText: { fontSize: 14, fontWeight: '600', color: COLORS.brandPrimary },
});
