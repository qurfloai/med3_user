import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../constants/theme';

const LABELS = ['Home', 'Office', 'Hospital', 'Pharmacy', 'Other'];

export default function AddressesScreen() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ label: 'Home', full_address: '', city: '', state: '', pincode: '' });
  const [fetching, setFetching] = useState(false);

  const fetchAddresses = async () => {
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      const res = await fetch(`${BACKEND_URL}/api/addresses?user_id=${userId}`);
      setAddresses(await res.json());
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAddresses(); }, []);

  const fetchLocation = async () => {
    setFetching(true);
    try {
      // Simulated location - in production would use expo-location
      setForm(prev => ({
        ...prev,
        full_address: '123 Health Street, Medical District',
        city: 'San Francisco',
        state: 'California',
        pincode: '94102'
      }));
    } catch (e) { console.log(e); }
    finally { setFetching(false); }
  };

  const saveAddress = async () => {
    if (!form.full_address) return;
    setSaving(true);
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      await fetch(`${BACKEND_URL}/api/addresses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, user_id: userId, is_default: addresses.length === 0 }),
      });
      setForm({ label: 'Home', full_address: '', city: '', state: '', pincode: '' });
      setShowForm(false);
      fetchAddresses();
    } catch (e) { console.log(e); }
    finally { setSaving(false); }
  };

  const setDefault = async (id: string) => {
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      await fetch(`${BACKEND_URL}/api/addresses/${id}/default?user_id=${userId}`, { method: 'PUT' });
      fetchAddresses();
    } catch (e) { console.log(e); }
  };

  const deleteAddress = async (id: string) => {
    try {
      await fetch(`${BACKEND_URL}/api/addresses/${id}`, { method: 'DELETE' });
      fetchAddresses();
    } catch (e) { console.log(e); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <TouchableOpacity testID="addresses-back-btn" style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>My Addresses</Text>
            <View style={{ width: 40 }} />
          </View>

          <Text style={styles.countText}>{addresses.length}/5 addresses saved</Text>

          {/* Existing Addresses */}
          {loading ? (
            <ActivityIndicator color={COLORS.brandPrimary} style={{ padding: 30 }} />
          ) : (
            addresses.map((addr: any) => (
              <View key={addr.id} style={[styles.addrCard, addr.is_default && styles.addrCardDefault]}>
                <View style={styles.addrHeader}>
                  <View style={[styles.labelBadge, { backgroundColor: COLORS.brandPrimary + '15' }]}>
                    <Ionicons name={addr.label === 'Home' ? 'home' : addr.label === 'Office' ? 'business' : 'location'} size={14} color={COLORS.brandPrimary} />
                    <Text style={styles.labelText}>{addr.label}</Text>
                  </View>
                  {addr.is_default && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultText}>Default</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.addrText}>{addr.full_address}</Text>
                {addr.city && <Text style={styles.addrSub}>{addr.city}, {addr.state} {addr.pincode}</Text>}
                <View style={styles.addrActions}>
                  {!addr.is_default && (
                    <TouchableOpacity testID={`set-default-${addr.id}`} style={styles.actionBtn} onPress={() => setDefault(addr.id)}>
                      <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.brandPrimary} />
                      <Text style={styles.actionText}>Set Default</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity testID={`delete-addr-${addr.id}`} style={styles.actionBtn} onPress={() => deleteAddress(addr.id)}>
                    <Ionicons name="trash-outline" size={16} color={COLORS.error} />
                    <Text style={[styles.actionText, { color: COLORS.error }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          {/* Add Address */}
          {addresses.length < 5 && (
            <>
              {!showForm ? (
                <TouchableOpacity testID="add-address-btn" style={styles.addBtn} onPress={() => setShowForm(true)}>
                  <Ionicons name="add-circle" size={22} color={COLORS.brandPrimary} />
                  <Text style={styles.addBtnText}>Add New Address</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.formCard}>
                  <Text style={styles.formTitle}>New Address</Text>

                  {/* Auto-fetch Location */}
                  <TouchableOpacity testID="fetch-location-btn" style={styles.locationBtn} onPress={fetchLocation} disabled={fetching}>
                    {fetching ? <ActivityIndicator size="small" color={COLORS.brandPrimary} /> : <Ionicons name="navigate" size={18} color={COLORS.brandPrimary} />}
                    <Text style={styles.locationBtnText}>{fetching ? 'Fetching...' : 'Use Current Location'}</Text>
                  </TouchableOpacity>

                  {/* Label */}
                  <Text style={styles.fieldLabel}>Label</Text>
                  <View style={styles.labelsRow}>
                    {LABELS.map((lbl) => (
                      <TouchableOpacity
                        key={lbl}
                        testID={`label-${lbl}`}
                        style={[styles.labelChip, form.label === lbl && styles.labelChipActive]}
                        onPress={() => setForm(prev => ({ ...prev, label: lbl }))}
                      >
                        <Text style={[styles.labelChipText, form.label === lbl && styles.labelChipTextActive]}>{lbl}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.fieldLabel}>Full Address</Text>
                  <TextInput testID="address-input" style={styles.input} placeholder="Enter full address" placeholderTextColor={COLORS.textTertiary} value={form.full_address} onChangeText={(t) => setForm(prev => ({ ...prev, full_address: t }))} multiline />

                  <View style={styles.inputRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>City</Text>
                      <TextInput testID="city-input" style={styles.input} placeholder="City" placeholderTextColor={COLORS.textTertiary} value={form.city} onChangeText={(t) => setForm(prev => ({ ...prev, city: t }))} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>State</Text>
                      <TextInput testID="state-input" style={styles.input} placeholder="State" placeholderTextColor={COLORS.textTertiary} value={form.state} onChangeText={(t) => setForm(prev => ({ ...prev, state: t }))} />
                    </View>
                  </View>

                  <Text style={styles.fieldLabel}>Pincode</Text>
                  <TextInput testID="pincode-input" style={styles.input} placeholder="Pincode" placeholderTextColor={COLORS.textTertiary} value={form.pincode} onChangeText={(t) => setForm(prev => ({ ...prev, pincode: t }))} keyboardType="number-pad" />

                  <View style={styles.formActions}>
                    <TouchableOpacity testID="cancel-address" style={styles.cancelBtn} onPress={() => setShowForm(false)}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity testID="save-address-btn" style={styles.saveBtn} onPress={saveAddress} disabled={saving}>
                      {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveBtnText}>Save Address</Text>}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </>
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: FONT_SIZES.h3, fontWeight: '700', color: COLORS.textPrimary },
  countText: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.md, fontWeight: '500' },
  addrCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  addrCardDefault: { borderWidth: 1.5, borderColor: COLORS.brandPrimary },
  addrHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  labelBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, gap: 4 },
  labelText: { fontSize: 12, fontWeight: '700', color: COLORS.brandPrimary },
  defaultBadge: { backgroundColor: '#10B98115', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  defaultText: { fontSize: 11, fontWeight: '700', color: COLORS.success },
  addrText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 2 },
  addrSub: { fontSize: 13, color: COLORS.textSecondary },
  addrActions: { flexDirection: 'row', gap: 16, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: 13, fontWeight: '600', color: COLORS.brandPrimary },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 20, gap: 10, borderWidth: 1.5, borderColor: COLORS.brandPrimary, borderStyle: 'dashed' },
  addBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.brandPrimary },
  formCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  formTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16 },
  locationBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.backgroundTertiary, borderRadius: 14, paddingVertical: 14, gap: 8, marginBottom: 16 },
  locationBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.brandPrimary },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  labelsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  labelChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  labelChipActive: { backgroundColor: COLORS.brandPrimary, borderColor: COLORS.brandPrimary },
  labelChipText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  labelChipTextActive: { color: '#FFFFFF' },
  input: { backgroundColor: COLORS.background, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: COLORS.textPrimary, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  inputRow: { flexDirection: 'row', gap: 12 },
  formActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, backgroundColor: COLORS.background, borderRadius: 14, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  cancelText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  saveBtn: { flex: 1, backgroundColor: COLORS.brandPrimary, borderRadius: 14, height: 48, alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
