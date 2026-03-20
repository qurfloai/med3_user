import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../constants/theme';

const ROLES = [
  { id: 'user', title: 'Patient / User', desc: 'Order medicines, book appointments', icon: 'person', color: '#7C3AED' },
  { id: 'doctor', title: 'Doctor', desc: 'Manage appointments & patients', icon: 'medkit', color: '#10B981' },
  { id: 'vendor', title: 'Vendor', desc: 'Sell medicines & manage store', icon: 'storefront', color: '#F59E0B' },
];

export default function RoleSelectScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity testID="role-back-btn" style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
      </TouchableOpacity>
      <Text style={styles.title}>Identify Yourself</Text>
      <Text style={styles.subtitle}>Select your role to get started</Text>
      <View style={styles.cardsWrap}>
        {ROLES.map((role) => (
          <TouchableOpacity
            key={role.id}
            testID={`role-${role.id}`}
            style={styles.roleCard}
            onPress={() => router.push({ pathname: '/register', params: { role: role.id } })}
            activeOpacity={0.85}
          >
            <View style={[styles.roleIconWrap, { backgroundColor: role.color + '15' }]}>
              <Ionicons name={role.icon as any} size={36} color={role.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.roleTitle}>{role.title}</Text>
              <Text style={styles.roleDesc}>{role.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textTertiary} />
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 24 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.textPrimary, marginTop: 24 },
  subtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 8, marginBottom: 32 },
  cardsWrap: { gap: 16 },
  roleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  roleIconWrap: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  roleTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  roleDesc: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
});
