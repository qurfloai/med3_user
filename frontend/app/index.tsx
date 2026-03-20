import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../constants/theme';

export default function SplashScreen() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const userId = await AsyncStorage.getItem('user_id');
        if (userId) {
          router.replace('/(tabs)');
          return;
        }
      } catch (e) {}
      setReady(true);
    };
    const timer = setTimeout(init, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topContent}>
          <Text style={styles.title}>Perfect{'\n'}Healthcare{'\n'}Solution</Text>
        </View>

        <View style={styles.centerContent}>
          <View style={styles.mainIcon}>
            <Ionicons name="medkit" size={80} color="#FFFFFF" />
          </View>
          <View style={styles.floatIcon1}>
            <View style={styles.pillIcon}><Ionicons name="fitness" size={28} color="#FF6B8A" /></View>
          </View>
          <View style={styles.floatIcon2}>
            <View style={styles.pillIcon2}><Ionicons name="heart" size={28} color="#7C3AED" /></View>
          </View>
          <View style={styles.floatIcon3}>
            <View style={styles.pillIcon3}><Ionicons name="pulse" size={28} color="#10B981" /></View>
          </View>
        </View>

        {ready && (
          <View style={styles.bottomContent}>
            <Text style={styles.subtitle}>Your health, our priority</Text>
            <TouchableOpacity testID="get-started-btn" style={styles.getStartedBtn} onPress={() => router.push('/role-select')} activeOpacity={0.85}>
              <Text style={styles.getStartedText}>Get Started</Text>
              <Ionicons name="arrow-forward" size={20} color={COLORS.brandPrimary} />
            </TouchableOpacity>
            <TouchableOpacity testID="already-account-btn" onPress={() => router.push('/login')} style={styles.loginLink}>
              <Text style={styles.loginText}>Already have an account? <Text style={styles.loginBold}>Sign In</Text></Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.brandPrimary },
  safe: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 28 },
  topContent: { marginTop: 60 },
  title: { fontSize: 42, fontWeight: '800', color: '#FFFFFF', lineHeight: 50 },
  centerContent: { alignItems: 'center', justifyContent: 'center', height: 260, position: 'relative' },
  mainIcon: { width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  floatIcon1: { position: 'absolute', top: 10, right: 40 },
  floatIcon2: { position: 'absolute', top: 60, left: 20 },
  floatIcon3: { position: 'absolute', bottom: 20, right: 20 },
  pillIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#FFF0F3', alignItems: 'center', justifyContent: 'center' },
  pillIcon2: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#F0E8FF', alignItems: 'center', justifyContent: 'center' },
  pillIcon3: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#E8FFF4', alignItems: 'center', justifyContent: 'center' },
  bottomContent: { alignItems: 'center', paddingBottom: 40 },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginBottom: 20 },
  getStartedBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderRadius: 30, height: 58, width: '100%', gap: 8 },
  getStartedText: { fontSize: 18, fontWeight: '700', color: COLORS.brandPrimary },
  loginLink: { marginTop: 20 },
  loginText: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  loginBold: { fontWeight: '700', color: '#FFFFFF' },
});
