import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../../constants/theme';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AppointmentsScreen() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const fetchAppointments = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/appointments?user_id=default_user`);
      const data = await res.json();
      setAppointments(data);
    } catch (e) { console.log(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  };

  const changeMonth = (offset: number) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + offset);
    setCurrentMonth(newMonth);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && currentMonth.getMonth() === today.getMonth() && currentMonth.getFullYear() === today.getFullYear();
  };

  const isSelected = (day: number) => {
    return day === selectedDate.getDate() && currentMonth.getMonth() === selectedDate.getMonth() && currentMonth.getFullYear() === selectedDate.getFullYear();
  };

  const hasAppointment = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return appointments.some(a => a.date === dateStr && a.status !== 'cancelled');
  };

  const filteredAppointments = appointments.filter(a => {
    const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
    return a.date === dateStr;
  });

  const cancelAppointment = async (id: string) => {
    try {
      await fetch(`${BACKEND_URL}/api/appointments/${id}`, { method: 'DELETE' });
      fetchAppointments();
    } catch (e) { console.log(e); }
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAppointments(); }} tintColor={COLORS.brandPrimary} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Appointments</Text>
          <TouchableOpacity testID="new-appointment-btn" style={styles.addBtn} onPress={() => router.push('/doctors')}>
            <Ionicons name="add" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Calendar */}
        <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity testID="prev-month-btn" onPress={() => changeMonth(-1)} style={styles.monthBtn}>
              <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.monthTitle}>{MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}</Text>
            <TouchableOpacity testID="next-month-btn" onPress={() => changeMonth(1)} style={styles.monthBtn}>
              <Ionicons name="chevron-forward" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.dayLabels}>
            {DAYS.map(d => <Text key={d} style={styles.dayLabel}>{d}</Text>)}
          </View>

          <View style={styles.daysGrid}>
            {days.map((day, i) => (
              <TouchableOpacity
                key={i}
                testID={day ? `cal-day-${day}` : `cal-empty-${i}`}
                style={[
                  styles.dayCell,
                  isSelected(day!) && styles.dayCellSelected,
                  isToday(day!) && !isSelected(day!) && styles.dayCellToday,
                ]}
                onPress={() => day && setSelectedDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day))}
                disabled={!day}
              >
                {day && (
                  <>
                    <Text style={[
                      styles.dayText,
                      isSelected(day) && styles.dayTextSelected,
                      isToday(day) && !isSelected(day) && styles.dayTextToday,
                    ]}>{day}</Text>
                    {hasAppointment(day) && <View style={[styles.apptDot, isSelected(day) && styles.apptDotSelected]} />}
                  </>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Appointments for selected date */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} Appointments
          </Text>
          <Text style={styles.apptCount}>{filteredAppointments.length} booked</Text>
        </View>

        {loading ? (
          <ActivityIndicator color={COLORS.brandPrimary} style={{ padding: 30 }} />
        ) : filteredAppointments.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={40} color={COLORS.textTertiary} />
            <Text style={styles.emptyText}>No appointments on this day</Text>
            <TouchableOpacity testID="book-new-cta" style={styles.bookNewBtn} onPress={() => router.push('/doctors')}>
              <Text style={styles.bookNewText}>Book Appointment</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredAppointments.map((appt, i) => (
            <View key={i} style={styles.apptCard}>
              <View style={styles.apptTimeWrap}>
                <Ionicons name="time" size={16} color={COLORS.brandPrimary} />
                <Text style={styles.apptTime}>{appt.time_slot}</Text>
              </View>
              <View style={styles.apptBody}>
                <View style={styles.apptAvatar}>
                  <Ionicons name="person" size={22} color={COLORS.brandPrimary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.apptDoctor}>{appt.doctor_name}</Text>
                  <Text style={styles.apptSpec}>{appt.specialty}</Text>
                  {appt.reason ? <Text style={styles.apptReason}>{appt.reason}</Text> : null}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <View style={[styles.statusBadge, appt.status === 'confirmed' ? styles.statusConfirmed : styles.statusCancelled]}>
                    <Text style={[styles.statusText, { color: appt.status === 'confirmed' ? COLORS.success : COLORS.error }]}>{appt.status}</Text>
                  </View>
                  {appt.status === 'confirmed' && (
                    <TouchableOpacity testID={`cancel-appt-${appt.id}`} onPress={() => cancelAppointment(appt.id)} style={{ marginTop: 8 }}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  title: { fontSize: FONT_SIZES.h2, fontWeight: '800', color: COLORS.textPrimary },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  calendarCard: { marginHorizontal: SPACING.md, backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.lg, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  monthBtn: { padding: 8 },
  monthTitle: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary },
  dayLabels: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 },
  dayLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textTertiary, width: 36, textAlign: 'center' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', marginVertical: 2 },
  dayCellSelected: { backgroundColor: COLORS.brandPrimary, borderRadius: 20 },
  dayCellToday: { borderWidth: 1.5, borderColor: COLORS.brandPrimary, borderRadius: 20 },
  dayText: { fontSize: 14, fontWeight: '500', color: COLORS.textPrimary },
  dayTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  dayTextToday: { color: COLORS.brandPrimary, fontWeight: '700' },
  apptDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: COLORS.brandPrimary, marginTop: 2 },
  apptDotSelected: { backgroundColor: '#FFFFFF' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, marginBottom: SPACING.sm },
  sectionTitle: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary },
  apptCount: { fontSize: FONT_SIZES.bodySm, color: COLORS.textSecondary },
  emptyCard: { marginHorizontal: SPACING.md, backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.xl, alignItems: 'center' },
  emptyText: { fontSize: FONT_SIZES.bodyMd, color: COLORS.textSecondary, marginTop: 8, marginBottom: 16 },
  bookNewBtn: { backgroundColor: COLORS.brandPrimary, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20 },
  bookNewText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  apptCard: { marginHorizontal: SPACING.md, backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  apptTimeWrap: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  apptTime: { fontSize: FONT_SIZES.bodySm, fontWeight: '700', color: COLORS.brandPrimary },
  apptBody: { flexDirection: 'row', alignItems: 'center' },
  apptAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  apptDoctor: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary },
  apptSpec: { fontSize: FONT_SIZES.bodySm, color: COLORS.textSecondary },
  apptReason: { fontSize: FONT_SIZES.caption, color: COLORS.textTertiary, marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  statusConfirmed: { backgroundColor: '#10B98115' },
  statusCancelled: { backgroundColor: '#EF444415' },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  cancelText: { fontSize: 12, color: COLORS.error, fontWeight: '600' },
});
