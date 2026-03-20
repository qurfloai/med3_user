import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;
  const float3 = useRef(new Animated.Value(0)).current;
  const btnAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const init = async () => {
      try {
        const userId = await AsyncStorage.getItem('user_id');
        if (userId) {
          router.replace('/(tabs)');
          return;
        }
      } catch (e) {}
      
      // Start animations
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      ]).start();

      // Floating animations
      const createFloat = (anim: Animated.Value, duration: number) => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, { toValue: -12, duration, useNativeDriver: true }),
            Animated.timing(anim, { toValue: 12, duration, useNativeDriver: true }),
          ])
        ).start();
      };
      createFloat(float1, 2000);
      createFloat(float2, 2500);
      createFloat(float3, 1800);

      // Pulse animation for main icon
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 1500, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        ])
      ).start();

      setReady(true);
      Animated.spring(btnAnim, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }).start();
    };
    const timer = setTimeout(init, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />
      <SafeAreaView style={styles.safe}>
        <Animated.View style={[styles.topContent, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.logoBadge}>
            <Ionicons name="pulse" size={16} color="#FFFFFF" />
            <Text style={styles.logoText}>QureFlo</Text>
          </View>
          <Text style={styles.title}>Your Health,{"\n"}Simplified</Text>
          <Text style={styles.tagline}>Smart healthcare at your fingertips</Text>
        </Animated.View>

        <View style={styles.centerContent}>
          <Animated.View style={[styles.mainIcon, { transform: [{ scale: pulseAnim }] }]}>
            <View style={styles.mainIconInner}>
              <Ionicons name="heart" size={52} color="#FFFFFF" />
            </View>
            <View style={styles.mainIconRing} />
          </Animated.View>
          <Animated.View style={[styles.floatIcon1, { transform: [{ translateY: float1 }] }]}>
            <View style={styles.pillIcon}><Ionicons name="medkit" size={24} color="#7C3AED" /></View>
          </Animated.View>
          <Animated.View style={[styles.floatIcon2, { transform: [{ translateY: float2 }] }]}>
            <View style={styles.pillIcon2}><Ionicons name="fitness" size={24} color="#10B981" /></View>
          </Animated.View>
          <Animated.View style={[styles.floatIcon3, { transform: [{ translateY: float3 }] }]}>
            <View style={styles.pillIcon3}><Ionicons name="pulse" size={24} color="#F59E0B" /></View>
          </Animated.View>
          <Animated.View style={[styles.floatIcon4, { transform: [{ translateY: float1 }] }]}>
            <View style={styles.pillIcon4}><Ionicons name="shield-checkmark" size={20} color="#EC4899" /></View>
          </Animated.View>
        </View>

        {ready && (
          <Animated.View style={[styles.bottomContent, { opacity: btnAnim, transform: [{ translateY: btnAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] }]}>
            <View style={styles.featureRow}>
              <View style={styles.featureItem}>
                <Ionicons name="flash" size={16} color="rgba(255,255,255,0.9)" />
                <Text style={styles.featureText}>30 min delivery</Text>
              </View>
              <View style={styles.featureDot} />
              <View style={styles.featureItem}>
                <Ionicons name="chatbubble" size={16} color="rgba(255,255,255,0.9)" />
                <Text style={styles.featureText}>AI Assistant</Text>
              </View>
              <View style={styles.featureDot} />
              <View style={styles.featureItem}>
                <Ionicons name="videocam" size={16} color="rgba(255,255,255,0.9)" />
                <Text style={styles.featureText}>Video consult</Text>
              </View>
            </View>
            <TouchableOpacity testID="get-started-btn" style={styles.getStartedBtn} onPress={() => router.push('/role-select')} activeOpacity={0.85}>
              <Text style={styles.getStartedText}>Get Started</Text>
              <View style={styles.arrowCircle}>
                <Ionicons name="arrow-forward" size={18} color={COLORS.brandPrimary} />
              </View>
            </TouchableOpacity>
            <TouchableOpacity testID="already-account-btn" onPress={() => router.push('/login')} style={styles.loginLink}>
              <Text style={styles.loginText}>Already have an account? <Text style={styles.loginBold}>Sign In</Text></Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#6D28D9' },
  bgCircle1: { position: 'absolute', top: -100, right: -80, width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(255,255,255,0.06)' },
  bgCircle2: { position: 'absolute', bottom: -50, left: -60, width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(255,255,255,0.04)' },
  safe: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 28 },
  topContent: { marginTop: 50 },
  logoBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, gap: 6, marginBottom: 16 },
  logoText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF', letterSpacing: 1 },
  title: { fontSize: 40, fontWeight: '900', color: '#FFFFFF', lineHeight: 48 },
  tagline: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginTop: 10, fontWeight: '500' },
  centerContent: { alignItems: 'center', justifyContent: 'center', height: 260, position: 'relative' },
  mainIcon: { width: 130, height: 130, borderRadius: 65, alignItems: 'center', justifyContent: 'center' },
  mainIconInner: { width: 110, height: 110, borderRadius: 55, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  mainIconRing: { position: 'absolute', width: 150, height: 150, borderRadius: 75, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.1)' },
  floatIcon1: { position: 'absolute', top: 10, right: 30 },
  floatIcon2: { position: 'absolute', top: 70, left: 15 },
  floatIcon3: { position: 'absolute', bottom: 30, right: 25 },
  floatIcon4: { position: 'absolute', bottom: 50, left: 40 },
  pillIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 5 },
  pillIcon2: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 5 },
  pillIcon3: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 5 },
  pillIcon4: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 5 },
  bottomContent: { alignItems: 'center', paddingBottom: 30 },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 8 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  featureText: { fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  featureDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: 'rgba(255,255,255,0.4)' },
  getStartedBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderRadius: 28, height: 58, width: '100%', gap: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 },
  getStartedText: { fontSize: 17, fontWeight: '800', color: COLORS.brandPrimary },
  arrowCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.brandPrimary + '15', alignItems: 'center', justifyContent: 'center' },
  loginLink: { marginTop: 18 },
  loginText: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  loginBold: { fontWeight: '700', color: '#FFFFFF' },
});
