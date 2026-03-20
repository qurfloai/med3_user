import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');

const ROLES = [
  { id: 'user', title: 'Patient', desc: 'Order medicines, book appointments, track health', icon: 'person', color: '#7C3AED', gradient: ['#7C3AED', '#A855F7'], features: ['Order medicines', 'Book doctors', 'AI health assistant'] },
  { id: 'doctor', title: 'Doctor', desc: 'Manage appointments, consult patients online', icon: 'medkit', color: '#10B981', gradient: ['#10B981', '#34D399'], features: ['Video consultations', 'Manage patients', 'Digital prescriptions'] },
  { id: 'vendor', title: 'Vendor', desc: 'Sell medicines, manage inventory & orders', icon: 'storefront', color: '#F59E0B', gradient: ['#F59E0B', '#FBBF24'], features: ['Manage store', 'Track orders', 'Analytics dashboard'] },
];

export default function RoleSelectScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const cardAnims = useRef(ROLES.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();

    ROLES.forEach((_, i) => {
      Animated.spring(cardAnims[i], { toValue: 1, friction: 7, tension: 40, delay: 200 + i * 150, useNativeDriver: true }).start();
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.bgDeco1} />
      <View style={styles.bgDeco2} />
      
      <TouchableOpacity testID="role-back-btn" style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
      </TouchableOpacity>

      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        <View style={styles.headerBadge}>
          <Ionicons name="people" size={14} color={COLORS.brandPrimary} />
          <Text style={styles.headerBadgeText}>QureFlo</Text>
        </View>
        <Text style={styles.title}>Who are you?</Text>
        <Text style={styles.subtitle}>Choose your role for a personalized experience</Text>
      </Animated.View>

      <View style={styles.cardsWrap}>
        {ROLES.map((role, i) => (
          <Animated.View key={role.id} style={{ opacity: cardAnims[i], transform: [{ translateY: cardAnims[i].interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }, { scale: cardAnims[i].interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }] }}>
            <TouchableOpacity
              testID={`role-${role.id}`}
              style={styles.roleCard}
              onPress={() => router.push({ pathname: '/register', params: { role: role.id } })}
              activeOpacity={0.85}
            >
              <View style={styles.roleCardTop}>
                <View style={[styles.roleIconWrap, { backgroundColor: role.color + '15' }]}>
                  <Ionicons name={role.icon as any} size={32} color={role.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roleTitle}>{role.title}</Text>
                  <Text style={styles.roleDesc}>{role.desc}</Text>
                </View>
                <View style={[styles.arrowCircle, { backgroundColor: role.color + '15' }]}>
                  <Ionicons name="arrow-forward" size={18} color={role.color} />
                </View>
              </View>
              <View style={styles.featureTags}>
                {role.features.map((f, j) => (
                  <View key={j} style={[styles.featureTag, { backgroundColor: role.color + '10' }]}>
                    <Ionicons name="checkmark-circle" size={12} color={role.color} />
                    <Text style={[styles.featureTagText, { color: role.color }]}>{f}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>

      <View style={styles.bottomHint}>
        <Ionicons name="information-circle-outline" size={16} color={COLORS.textTertiary} />
        <Text style={styles.hintText}>You can change your role later in settings</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 24 },
  bgDeco1: { position: 'absolute', top: -60, right: -40, width: 200, height: 200, borderRadius: 100, backgroundColor: COLORS.brandPrimary + '08' },
  bgDeco2: { position: 'absolute', bottom: 100, left: -50, width: 150, height: 150, borderRadius: 75, backgroundColor: '#10B981' + '08' },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', marginTop: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  headerBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brandPrimary + '12', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14, gap: 5, marginTop: 20 },
  headerBadgeText: { fontSize: 12, fontWeight: '700', color: COLORS.brandPrimary },
  title: { fontSize: 34, fontWeight: '900', color: COLORS.textPrimary, marginTop: 12, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, marginTop: 6, marginBottom: 24, lineHeight: 22 },
  cardsWrap: { gap: 14 },
  roleCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 20, padding: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  roleCardTop: { flexDirection: 'row', alignItems: 'center' },
  roleIconWrap: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  roleTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  roleDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3, lineHeight: 17 },
  arrowCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  featureTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  featureTag: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, gap: 4 },
  featureTagText: { fontSize: 11, fontWeight: '600' },
  bottomHint: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 'auto', marginBottom: 20, paddingTop: 16 },
  hintText: { fontSize: 12, color: COLORS.textTertiary, fontWeight: '500' },
});
