import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Animated, Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING, BACKEND_URL } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function OrderTrackingScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const [tracking, setTracking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const driverAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchTracking();
    // Pulse animation for driver marker
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.3, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
    // Driver movement animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(driverAnim, { toValue: 1, duration: 3000, useNativeDriver: true }),
        Animated.timing(driverAnim, { toValue: 0, duration: 3000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const fetchTracking = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/orders/${orderId}/tracking`);
      const data = await res.json();
      setTracking(data);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.brandPrimary} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  const driver = tracking?.driver;
  const steps = tracking?.steps || [];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity testID="tracking-back" style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Track Order</Text>
          <TouchableOpacity style={styles.refreshBtn} onPress={fetchTracking}>
            <Ionicons name="refresh" size={20} color={COLORS.brandPrimary} />
          </TouchableOpacity>
        </View>

        {/* Map View Simulation */}
        <View style={styles.mapContainer}>
          <View style={styles.mapBg}>
            {/* Grid lines to simulate map */}
            {[...Array(8)].map((_, i) => (
              <View key={`h${i}`} style={[styles.gridLineH, { top: i * 35 }]} />
            ))}
            {[...Array(10)].map((_, i) => (
              <View key={`v${i}`} style={[styles.gridLineV, { left: i * (width - 32) / 10 }]} />
            ))}
            {/* Road */}
            <View style={styles.road} />
            <View style={styles.roadH} />
            {/* Destination marker */}
            <View style={styles.destMarker}>
              <View style={styles.destPin}>
                <Ionicons name="home" size={16} color="#FFFFFF" />
              </View>
              <Text style={styles.destLabel}>Your Location</Text>
            </View>
            {/* Store marker */}
            <View style={styles.storeMarker}>
              <View style={styles.storePin}>
                <Ionicons name="medkit" size={14} color="#FFFFFF" />
              </View>
              <Text style={styles.storeLabel}>Pharmacy</Text>
            </View>
            {/* Driver marker animated */}
            <Animated.View style={[styles.driverMarker, {
              transform: [{
                translateX: driverAnim.interpolate({ inputRange: [0, 1], outputRange: [40, width * 0.5] })
              }, {
                translateY: driverAnim.interpolate({ inputRange: [0, 1], outputRange: [60, -20] })
              }]
            }]}>
              <Animated.View style={[styles.driverPulse, { transform: [{ scale: pulseAnim }] }]} />
              <View style={styles.driverPin}>
                <Ionicons name="bicycle" size={16} color="#FFFFFF" />
              </View>
            </Animated.View>
            {/* Route dots */}
            <View style={styles.routeLine} />
          </View>

          {/* ETA overlay */}
          <View style={styles.etaOverlay}>
            <View style={styles.etaBadge}>
              <Ionicons name="time" size={16} color={COLORS.brandPrimary} />
              <Text style={styles.etaText}>ETA: {driver?.eta_minutes || 25} min</Text>
            </View>
            {tracking?.is_instamed && (
              <View style={styles.expressTag}>
                <Ionicons name="flash" size={12} color="#FFFFFF" />
                <Text style={styles.expressText}>Express</Text>
              </View>
            )}
          </View>
        </View>

        {/* Driver Info */}
        {driver && (
          <View style={styles.driverCard}>
            <View style={styles.driverAvatar}>
              <Ionicons name="person" size={24} color={COLORS.brandPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.driverName}>{driver.name}</Text>
              <Text style={styles.driverVehicle}>{driver.vehicle}</Text>
            </View>
            <TouchableOpacity style={styles.callBtn}>
              <Ionicons name="call" size={18} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.chatBtn}>
              <Ionicons name="chatbubble" size={18} color={COLORS.brandPrimary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Order Steps */}
        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>Order Status</Text>
          {steps.map((step: any, i: number) => (
            <View key={i} style={styles.stepRow}>
              <View style={styles.stepTimeline}>
                <View style={[styles.stepDot, step.done && styles.stepDotDone]} >
                  {step.done && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
                </View>
                {i < steps.length - 1 && <View style={[styles.stepLine, step.done && styles.stepLineDone]} />}
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepLabel, step.done && styles.stepLabelDone]}>{step.label}</Text>
                {step.time ? <Text style={styles.stepTime}>{new Date(step.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text> : null}
              </View>
            </View>
          ))}
        </View>

        {/* Order ID */}
        <View style={styles.orderIdCard}>
          <Text style={styles.orderIdLabel}>Order ID</Text>
          <Text style={styles.orderIdValue}>#{orderId?.slice(0, 8)}</Text>
        </View>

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
  refreshBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  mapContainer: { marginHorizontal: SPACING.md, borderRadius: 20, overflow: 'hidden', height: 250, marginBottom: SPACING.md, position: 'relative' },
  mapBg: { flex: 1, backgroundColor: '#E8E0F0', position: 'relative', overflow: 'hidden' },
  gridLineH: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'rgba(124,58,237,0.06)' },
  gridLineV: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(124,58,237,0.06)' },
  road: { position: 'absolute', top: '40%', left: 20, right: 20, height: 6, backgroundColor: 'rgba(124,58,237,0.12)', borderRadius: 3 },
  roadH: { position: 'absolute', top: 40, bottom: 40, left: '55%', width: 6, backgroundColor: 'rgba(124,58,237,0.12)', borderRadius: 3 },
  routeLine: { position: 'absolute', top: '42%', left: 60, right: 60, height: 3, backgroundColor: COLORS.brandPrimary + '40', borderRadius: 2, borderStyle: 'dashed' },
  destMarker: { position: 'absolute', bottom: 30, right: 30, alignItems: 'center' },
  destPin: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.brandPrimary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 4 },
  destLabel: { fontSize: 9, fontWeight: '700', color: COLORS.textPrimary, marginTop: 3, backgroundColor: '#FFFFFF', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  storeMarker: { position: 'absolute', top: 30, left: 30, alignItems: 'center' },
  storePin: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center' },
  storeLabel: { fontSize: 9, fontWeight: '700', color: COLORS.textPrimary, marginTop: 3, backgroundColor: '#FFFFFF', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  driverMarker: { position: 'absolute', top: '35%', left: 0, alignItems: 'center' },
  driverPulse: { position: 'absolute', width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.brandPrimary + '20' },
  driverPin: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center', shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 6, elevation: 4 },
  etaOverlay: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', gap: 8 },
  etaBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  etaText: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  expressTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.brandPrimary, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, gap: 4 },
  expressText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  driverCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 18, padding: 16, marginHorizontal: SPACING.md, marginBottom: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  driverAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  driverName: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  driverVehicle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  callBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  chatBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center' },
  stepsCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 18, padding: 18, marginHorizontal: SPACING.md, marginBottom: SPACING.md },
  stepsTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16 },
  stepRow: { flexDirection: 'row', minHeight: 50 },
  stepTimeline: { alignItems: 'center', marginRight: 14 },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  stepDotDone: { backgroundColor: COLORS.success },
  stepLine: { width: 2, flex: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  stepLineDone: { backgroundColor: COLORS.success },
  stepContent: { flex: 1, paddingBottom: 16 },
  stepLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  stepLabelDone: { color: COLORS.textPrimary, fontWeight: '700' },
  stepTime: { fontSize: 12, color: COLORS.textTertiary, marginTop: 2 },
  orderIdCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 16, marginHorizontal: SPACING.md },
  orderIdLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  orderIdValue: { fontSize: 14, fontWeight: '700', color: COLORS.brandPrimary },
});
