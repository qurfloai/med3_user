import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, Switch, ActivityIndicator, Alert, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, BACKEND_URL } from '../constants/theme';

const FREQUENCIES = ['Daily', 'Twice Daily', 'Three Times', 'Weekly', 'Custom'];
const MEAL_TIMING = ['Before Meal', 'After Meal', 'With Meal', 'Any Time'];

export default function MedicineRemindersScreen() {
  const router = useRouter();
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('Daily');
  const [mealTiming, setMealTiming] = useState('After Meal');
  const [time, setTime] = useState('08:00');
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchReminders(); }, []);

  const fetchReminders = async () => {
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      const res = await fetch(`${BACKEND_URL}/api/reminders?user_id=${userId}`);
      const data = await res.json();
      setReminders(Array.isArray(data) ? data : []);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  const addReminder = async () => {
    if (!medName.trim()) return;
    setSaving(true);
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      await fetch(`${BACKEND_URL}/api/reminders`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, medicine_name: medName, dosage, frequency, meal_timing: mealTiming, time, enabled: true }),
      });
      setMedName(''); setDosage(''); setShowAdd(false);
      fetchReminders();
    } catch (e) { console.log(e); }
    finally { setSaving(false); }
  };

  const toggleReminder = async (id: string, enabled: boolean) => {
    try {
      await fetch(`${BACKEND_URL}/api/reminders/${id}/toggle`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled }),
      });
      fetchReminders();
    } catch (e) { console.log(e); }
  };

  const deleteReminder = async (id: string) => {
    try {
      await fetch(`${BACKEND_URL}/api/reminders/${id}`, { method: 'DELETE' });
      fetchReminders();
    } catch (e) { console.log(e); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Medicine Reminders</Text>
          <TouchableOpacity style={styles.addBtnHeader} onPress={() => setShowAdd(!showAdd)}>
            <Ionicons name={showAdd ? 'close' : 'add'} size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Add Reminder Form */}
        {showAdd && (
          <View style={styles.addCard}>
            <Text style={styles.addTitle}>New Reminder</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="medkit-outline" size={18} color={COLORS.textTertiary} />
              <TextInput style={styles.input} placeholder="Medicine Name" placeholderTextColor={COLORS.textTertiary} value={medName} onChangeText={setMedName} />
            </View>
            <View style={styles.inputWrap}>
              <Ionicons name="flask-outline" size={18} color={COLORS.textTertiary} />
              <TextInput style={styles.input} placeholder="Dosage (e.g. 500mg)" placeholderTextColor={COLORS.textTertiary} value={dosage} onChangeText={setDosage} />
            </View>
            <Text style={styles.fieldLabel}>Frequency</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {FREQUENCIES.map(f => (
                <TouchableOpacity key={f} style={[styles.chip, frequency === f && styles.chipActive]} onPress={() => setFrequency(f)}>
                  <Text style={[styles.chipText, frequency === f && styles.chipTextActive]}>{f}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={styles.fieldLabel}>Meal Timing</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {MEAL_TIMING.map(m => (
                <TouchableOpacity key={m} style={[styles.chip, mealTiming === m && styles.chipActive]} onPress={() => setMealTiming(m)}>
                  <Text style={[styles.chipText, mealTiming === m && styles.chipTextActive]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.inputWrap}>
              <Ionicons name="time-outline" size={18} color={COLORS.textTertiary} />
              <TextInput style={styles.input} placeholder="Time (HH:MM)" placeholderTextColor={COLORS.textTertiary} value={time} onChangeText={setTime} />
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={addReminder} disabled={saving}>
              {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveBtnText}>Set Reminder</Text>}
            </TouchableOpacity>
          </View>
        )}

        {/* Reminders List */}
        {loading ? <ActivityIndicator color={COLORS.brandPrimary} style={{ marginTop: 40 }} /> : (
          reminders.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="alarm-outline" size={56} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No Reminders Set</Text>
              <Text style={styles.emptySub}>Add medicine reminders to never miss a dose</Text>
              <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowAdd(true)}>
                <Text style={styles.emptyBtnText}>Add Reminder</Text>
              </TouchableOpacity>
            </View>
          ) : (
            reminders.map((r: any) => (
              <View key={r.id} style={styles.reminderCard}>
                <View style={styles.reminderLeft}>
                  <View style={[styles.reminderIcon, { backgroundColor: r.enabled ? COLORS.brandPrimary + '15' : COLORS.border + '50' }]}>
                    <Ionicons name="medkit" size={20} color={r.enabled ? COLORS.brandPrimary : COLORS.textTertiary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reminderName}>{r.medicine_name}</Text>
                    <Text style={styles.reminderDosage}>{r.dosage} - {r.frequency}</Text>
                    <View style={styles.reminderMeta}>
                      <Ionicons name="time" size={12} color={COLORS.textTertiary} />
                      <Text style={styles.reminderTime}>{r.time} - {r.meal_timing}</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.reminderRight}>
                  <Switch
                    value={r.enabled}
                    onValueChange={(val) => toggleReminder(r.id, val)}
                    trackColor={{ false: COLORS.border, true: COLORS.brandPrimary + '60' }}
                    thumbColor={r.enabled ? COLORS.brandPrimary : COLORS.textTertiary}
                  />
                  <TouchableOpacity onPress={() => deleteReminder(r.id)} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={16} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )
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
  addBtnHeader: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  addCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 20, padding: 18, marginHorizontal: SPACING.md, marginBottom: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
  addTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 14 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: 14, paddingHorizontal: 14, height: 50, marginBottom: 10, gap: 8 },
  input: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 6 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: COLORS.background, marginRight: 8, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.brandPrimary, borderColor: COLORS.brandPrimary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  saveBtn: { backgroundColor: COLORS.brandPrimary, borderRadius: 14, height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  saveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  emptyState: { alignItems: 'center', marginTop: 60, padding: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginTop: 16 },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
  emptyBtn: { backgroundColor: COLORS.brandPrimary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20, marginTop: 16 },
  emptyBtnText: { color: '#FFFFFF', fontWeight: '700' },
  reminderCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 14, marginHorizontal: SPACING.md, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  reminderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  reminderIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  reminderName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  reminderDosage: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  reminderMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  reminderTime: { fontSize: 11, color: COLORS.textTertiary },
  reminderRight: { alignItems: 'center', gap: 6 },
  deleteBtn: { padding: 4 },
});
