import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, ActivityIndicator, Alert, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../constants/theme';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function BookAppointmentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ doctorId: string; doctorName: string; specialty: string; fee: string; slots: string }>();
  const slots = params.slots ? JSON.parse(params.slots) : [];

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);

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

  const isPast = (day: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    return checkDate < today;
  };

  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    return day === selectedDate.getDate() && currentMonth.getMonth() === selectedDate.getMonth();
  };

  const bookAppointment = async () => {
    if (!selectedDate || !selectedSlot) {
      if (Platform.OS === 'web') {
        alert('Please select a date and time slot');
      } else {
        Alert.alert('Error', 'Please select a date and time slot');
      }
      return;
    }
    setBooking(true);
    try {
      const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
      await fetch(`${BACKEND_URL}/api/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctor_id: params.doctorId,
          doctor_name: params.doctorName,
          specialty: params.specialty,
          date: dateStr,
          time_slot: selectedSlot,
          reason,
          user_id: 'default_user',
        }),
      });
      if (Platform.OS === 'web') {
        alert('Appointment booked successfully!');
      } else {
        Alert.alert('Success', 'Appointment booked successfully!');
      }
      router.push('/appointments');
    } catch (e) { console.log(e); }
    finally { setBooking(false); }
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity testID="book-back-btn" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Book Appointment</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Doctor Info */}
        <View style={styles.docCard}>
          <View style={styles.docAvatar}>
            <Text style={styles.docInitials}>{params.doctorName?.split(' ').slice(0, 2).map(n => n[0]).join('') || 'DR'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.docName}>{params.doctorName}</Text>
            <Text style={styles.docSpec}>{params.specialty}</Text>
          </View>
          <Text style={styles.docFee}>${params.fee}</Text>
        </View>

        {/* Calendar */}
        <View style={styles.calendarCard}>
          <View style={styles.calHeader}>
            <TouchableOpacity testID="book-prev-month" onPress={() => changeMonth(-1)}>
              <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.monthTitle}>{MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}</Text>
            <TouchableOpacity testID="book-next-month" onPress={() => changeMonth(1)}>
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
                testID={day ? `book-day-${day}` : `book-empty-${i}`}
                style={[
                  styles.dayCell,
                  isSelected(day!) && styles.dayCellSelected,
                  isToday(day!) && !isSelected(day!) && styles.dayCellToday,
                  isPast(day!) && styles.dayCellPast,
                ]}
                onPress={() => day && !isPast(day) && setSelectedDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day))}
                disabled={!day || isPast(day!)}
              >
                {day && (
                  <Text style={[
                    styles.dayText,
                    isSelected(day) && styles.dayTextSelected,
                    isToday(day) && !isSelected(day) && styles.dayTextToday,
                    isPast(day) && styles.dayTextPast,
                  ]}>{day}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Time Slots */}
        <Text style={styles.sectionTitle}>Available Time Slots</Text>
        <View style={styles.slotsGrid}>
          {slots.map((slot: string) => (
            <TouchableOpacity
              key={slot}
              testID={`slot-${slot}`}
              style={[styles.slotChip, selectedSlot === slot && styles.slotChipActive]}
              onPress={() => setSelectedSlot(slot)}
            >
              <Ionicons name="time-outline" size={14} color={selectedSlot === slot ? '#FFFFFF' : COLORS.brandPrimary} />
              <Text style={[styles.slotText, selectedSlot === slot && styles.slotTextActive]}>{slot}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Reason */}
        <Text style={styles.sectionTitle}>Reason for Visit (Optional)</Text>
        <TextInput
          testID="reason-input"
          style={styles.reasonInput}
          placeholder="e.g., Regular checkup, follow-up..."
          placeholderTextColor={COLORS.textTertiary}
          value={reason}
          onChangeText={setReason}
          multiline
          maxLength={200}
        />

        {/* Book Button */}
        <TouchableOpacity
          testID="confirm-booking-btn"
          style={[styles.bookBtn, (!selectedDate || !selectedSlot) && styles.bookBtnDisabled]}
          onPress={bookAppointment}
          disabled={booking || !selectedDate || !selectedSlot}
        >
          {booking ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.bookBtnText}>Confirm Booking • ${params.fee}</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: FONT_SIZES.h3, fontWeight: '700', color: COLORS.textPrimary },
  docCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: SPACING.md, backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  docAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  docInitials: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.brandPrimary },
  docName: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary },
  docSpec: { fontSize: FONT_SIZES.bodySm, color: COLORS.brandPrimary, fontWeight: '500' },
  docFee: { fontSize: FONT_SIZES.h3, fontWeight: '800', color: COLORS.brandPrimary },
  calendarCard: { marginHorizontal: SPACING.md, backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.lg, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  calHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  monthTitle: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary },
  dayLabels: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 },
  dayLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textTertiary, width: 36, textAlign: 'center' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', marginVertical: 2 },
  dayCellSelected: { backgroundColor: COLORS.brandPrimary, borderRadius: 20 },
  dayCellToday: { borderWidth: 1.5, borderColor: COLORS.brandPrimary, borderRadius: 20 },
  dayCellPast: { opacity: 0.3 },
  dayText: { fontSize: 14, fontWeight: '500', color: COLORS.textPrimary },
  dayTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  dayTextToday: { color: COLORS.brandPrimary, fontWeight: '700' },
  dayTextPast: { color: COLORS.textTertiary },
  sectionTitle: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary, marginHorizontal: SPACING.md, marginBottom: SPACING.sm },
  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.md, gap: 8, marginBottom: SPACING.lg },
  slotChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, gap: 6, borderWidth: 1, borderColor: COLORS.border },
  slotChipActive: { backgroundColor: COLORS.brandPrimary, borderColor: COLORS.brandPrimary },
  slotText: { fontSize: FONT_SIZES.bodySm, fontWeight: '600', color: COLORS.brandPrimary },
  slotTextActive: { color: '#FFFFFF' },
  reasonInput: { marginHorizontal: SPACING.md, backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, fontSize: FONT_SIZES.bodySm, color: COLORS.textPrimary, minHeight: 80, textAlignVertical: 'top', marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.border },
  bookBtn: { marginHorizontal: SPACING.md, backgroundColor: COLORS.brandPrimary, borderRadius: 16, height: 56, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.brandPrimary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  bookBtnDisabled: { opacity: 0.5 },
  bookBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});
