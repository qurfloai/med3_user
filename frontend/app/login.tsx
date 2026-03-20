import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, BACKEND_URL } from '../constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill all fields'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || 'Login failed'); setLoading(false); return; }
      await AsyncStorage.setItem('user_id', data.id);
      await AsyncStorage.setItem('user_name', data.name);
      await AsyncStorage.setItem('user_role', data.role || 'user');
      router.replace('/(tabs)');
    } catch (e) { setError('Connection error'); }
    finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <TouchableOpacity testID="login-back-btn" style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <Animated.View style={{ opacity: fadeAnim }}>
            <View style={styles.iconCircle}>
              <Ionicons name="pulse" size={32} color={COLORS.brandPrimary} />
            </View>
            <Text style={styles.brand}>QureFlo</Text>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to your account</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={COLORS.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.inputWrap}>
              <View style={styles.inputIcon}><Ionicons name="mail-outline" size={18} color={COLORS.textTertiary} /></View>
              <TextInput testID="login-email" style={styles.input} placeholder="Email Address" placeholderTextColor={COLORS.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            </View>
            <View style={styles.inputWrap}>
              <View style={styles.inputIcon}><Ionicons name="lock-closed-outline" size={18} color={COLORS.textTertiary} /></View>
              <TextInput testID="login-password" style={styles.input} placeholder="Password" placeholderTextColor={COLORS.textTertiary} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                <Ionicons name={showPass ? 'eye' : 'eye-off'} size={18} color={COLORS.textTertiary} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.forgotBtn}><Text style={styles.forgotText}>Forgot Password?</Text></TouchableOpacity>

            <TouchableOpacity testID="login-submit-btn" style={styles.loginBtn} onPress={handleLogin} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFFFFF" /> : (
                <View style={styles.loginBtnInner}>
                  <Text style={styles.loginBtnText}>Sign In</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or continue with</Text>
              <View style={styles.dividerLine} />
            </View>
            <View style={styles.socialRow}>
              <TouchableOpacity testID="login-google" style={styles.socialBtn}>
                <Ionicons name="logo-google" size={22} color="#DB4437" />
                <Text style={styles.socialLabel}>Google</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="login-apple" style={styles.socialBtn}>
                <Ionicons name="logo-apple" size={22} color="#000000" />
                <Text style={styles.socialLabel}>Apple</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity testID="go-to-register" onPress={() => router.push('/role-select')} style={styles.registerLink}>
              <Text style={styles.registerText}>Don't have an account? <Text style={styles.registerBold}>Sign Up</Text></Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: 24, paddingBottom: 40 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', marginTop: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  iconCircle: { width: 64, height: 64, borderRadius: 20, backgroundColor: COLORS.brandPrimary + '12', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 32 },
  brand: { fontSize: 16, fontWeight: '800', color: COLORS.brandPrimary, textAlign: 'center', marginTop: 8, letterSpacing: 1 },
  title: { fontSize: 30, fontWeight: '900', color: COLORS.textPrimary, marginTop: 16, letterSpacing: -0.5 },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, marginTop: 6, marginBottom: 28 },
  errorBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderRadius: 12, padding: 12, marginBottom: 14, gap: 8 },
  errorText: { fontSize: 13, color: COLORS.error, fontWeight: '600', flex: 1 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, height: 56, marginBottom: 12, borderWidth: 1.5, borderColor: COLORS.border + '80', paddingRight: 8 },
  inputIcon: { width: 44, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontSize: 15, color: COLORS.textPrimary },
  eyeBtn: { padding: 8 },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 20 },
  forgotText: { fontSize: 13, fontWeight: '600', color: COLORS.brandPrimary },
  loginBtn: { backgroundColor: COLORS.brandPrimary, borderRadius: 16, height: 56, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.brandPrimary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  loginBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  loginBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, fontSize: 12, color: COLORS.textTertiary, fontWeight: '500' },
  socialRow: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  socialBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 52, borderRadius: 16, backgroundColor: COLORS.backgroundSecondary, gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  socialLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  registerLink: { alignItems: 'center', marginTop: 24 },
  registerText: { fontSize: 14, color: COLORS.textSecondary },
  registerBold: { fontWeight: '700', color: COLORS.brandPrimary },
});
