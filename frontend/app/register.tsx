import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, BACKEND_URL } from '../constants/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role: string }>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const roleLabel = role === 'doctor' ? 'Doctor' : role === 'vendor' ? 'Vendor' : 'Patient';
  const roleColor = role === 'doctor' ? '#10B981' : role === 'vendor' ? '#F59E0B' : '#7C3AED';
  const roleIcon = role === 'doctor' ? 'medkit' : role === 'vendor' ? 'storefront' : 'person';

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const handleSocialAuth = async (provider: string) => {
    setLoading(true);
    try {
      const mockName = provider === 'google' ? 'Google User' : 'Apple User';
      const mockEmail = provider === 'google' ? 'user@gmail.com' : 'user@icloud.com';
      const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: mockName, email: mockEmail, password: 'social_auth', phone: '', role: role || 'user' }),
      });
      if (res.status === 400) {
        const loginRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: mockEmail, password: 'social_auth' }),
        });
        const data = await loginRes.json();
        await AsyncStorage.setItem('user_id', data.id);
        await AsyncStorage.setItem('user_name', data.name);
        await AsyncStorage.setItem('user_role', data.role || 'user');
        router.replace('/(tabs)');
        return;
      }
      const data = await res.json();
      await AsyncStorage.setItem('user_id', data.id);
      await AsyncStorage.setItem('user_name', data.name);
      await AsyncStorage.setItem('user_role', data.role || 'user');
      router.replace('/(tabs)');
    } catch (e) { setError('Connection error'); }
    finally { setLoading(false); }
  };

  const handleRegister = async () => {
    if (!name || !email || !password || !phone) { setError('Please fill all fields'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone, role: role || 'user' }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || 'Registration failed'); setLoading(false); return; }
      await AsyncStorage.setItem('user_id', data.id);
      await AsyncStorage.setItem('user_name', data.name);
      await AsyncStorage.setItem('user_role', data.role || 'user');
      await fetch(`${BACKEND_URL}/api/auth/send-otp`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, user_id: data.id }),
      });
      router.push({ pathname: '/otp-verify', params: { phone, userId: data.id } });
    } catch (e) { setError('Connection error'); }
    finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <View style={styles.headerRow}>
            <TouchableOpacity testID="register-back-btn" style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <View style={styles.stepIndicator}>
              <View style={[styles.stepDot, styles.stepDotActive]} />
              <View style={styles.stepLine} />
              <View style={styles.stepDot} />
            </View>
          </View>

          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.title}>Create Account</Text>
            <View style={[styles.roleBadge, { backgroundColor: roleColor + '12' }]}>
              <View style={[styles.roleBadgeIcon, { backgroundColor: roleColor + '20' }]}>
                <Ionicons name={roleIcon as any} size={14} color={roleColor} />
              </View>
              <Text style={[styles.roleText, { color: roleColor }]}>Joining as {roleLabel}</Text>
            </View>

            {/* Social Auth */}
            <View style={styles.socialSection}>
              <TouchableOpacity testID="google-auth-btn" style={styles.socialBtn} onPress={() => handleSocialAuth('google')}>
                <View style={styles.socialIconWrap}>
                  <Ionicons name="logo-google" size={20} color="#DB4437" />
                </View>
                <Text style={styles.socialText}>Continue with Google</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="apple-auth-btn" style={styles.socialBtn} onPress={() => handleSocialAuth('apple')}>
                <View style={styles.socialIconWrap}>
                  <Ionicons name="logo-apple" size={20} color="#000000" />
                </View>
                <Text style={styles.socialText}>Continue with Apple</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or register manually</Text>
              <View style={styles.dividerLine} />
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={COLORS.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.inputWrap}>
              <View style={styles.inputIcon}><Ionicons name="person-outline" size={18} color={COLORS.textTertiary} /></View>
              <TextInput testID="register-name" style={styles.input} placeholder="Full Name" placeholderTextColor={COLORS.textTertiary} value={name} onChangeText={setName} />
            </View>

            <View style={styles.inputWrap}>
              <View style={styles.inputIcon}><Ionicons name="mail-outline" size={18} color={COLORS.textTertiary} /></View>
              <TextInput testID="register-email" style={styles.input} placeholder="Email Address" placeholderTextColor={COLORS.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            </View>

            <View style={styles.inputWrap}>
              <View style={styles.inputIcon}><Ionicons name="call-outline" size={18} color={COLORS.textTertiary} /></View>
              <TextInput testID="register-phone" style={styles.input} placeholder="Phone Number" placeholderTextColor={COLORS.textTertiary} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            </View>

            <View style={styles.inputWrap}>
              <View style={styles.inputIcon}><Ionicons name="lock-closed-outline" size={18} color={COLORS.textTertiary} /></View>
              <TextInput testID="register-password" style={styles.input} placeholder="Password" placeholderTextColor={COLORS.textTertiary} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                <Ionicons name={showPass ? 'eye' : 'eye-off'} size={18} color={COLORS.textTertiary} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity testID="register-submit-btn" style={[styles.registerBtn, { backgroundColor: roleColor }]} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFFFFF" /> : (
                <View style={styles.registerBtnInner}>
                  <Text style={styles.registerBtnText}>Create Account</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity testID="go-to-login" onPress={() => router.push('/login')} style={styles.loginLink}>
              <Text style={styles.loginText}>Already have an account? <Text style={styles.loginBold}>Sign In</Text></Text>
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
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 8 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  stepIndicator: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  stepDotActive: { backgroundColor: COLORS.brandPrimary, width: 24 },
  stepLine: { width: 12, height: 2, backgroundColor: COLORS.border },
  title: { fontSize: 30, fontWeight: '900', color: COLORS.textPrimary, marginTop: 16, letterSpacing: -0.5 },
  roleBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, marginTop: 10, gap: 8 },
  roleBadgeIcon: { width: 24, height: 24, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  roleText: { fontSize: 13, fontWeight: '700' },
  socialSection: { marginTop: 24, gap: 10 },
  socialBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, height: 54, paddingHorizontal: 16, gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  socialIconWrap: { width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  socialText: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 22 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, fontSize: 12, color: COLORS.textTertiary, fontWeight: '500' },
  errorBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', borderRadius: 12, padding: 12, marginBottom: 14, gap: 8 },
  errorText: { fontSize: 13, color: COLORS.error, fontWeight: '600', flex: 1 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, height: 56, marginBottom: 12, borderWidth: 1.5, borderColor: COLORS.border + '80', paddingRight: 8 },
  inputIcon: { width: 44, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontSize: 15, color: COLORS.textPrimary },
  eyeBtn: { padding: 8 },
  registerBtn: { borderRadius: 16, height: 56, alignItems: 'center', justifyContent: 'center', marginTop: 8, shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 4 },
  registerBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  registerBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  loginLink: { alignItems: 'center', marginTop: 20 },
  loginText: { fontSize: 14, color: COLORS.textSecondary },
  loginBold: { fontWeight: '700', color: COLORS.brandPrimary },
});
