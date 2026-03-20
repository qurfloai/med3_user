import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator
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

  const roleLabel = role === 'doctor' ? 'Doctor' : role === 'vendor' ? 'Vendor' : 'Patient';

  const handleSocialAuth = async (provider: string) => {
    setLoading(true);
    try {
      const mockName = provider === 'google' ? 'Google User' : 'Apple User';
      const mockEmail = provider === 'google' ? 'user@gmail.com' : 'user@icloud.com';
      const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: mockName, email: mockEmail, password: 'social_auth', phone: '', role: role || 'user' }),
      });
      if (res.status === 400) {
        const loginRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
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
    if (!name || !email || !password || !phone) {
      setError('Please fill all fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone, role: role || 'user' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || 'Registration failed');
        setLoading(false);
        return;
      }
      await AsyncStorage.setItem('user_id', data.id);
      await AsyncStorage.setItem('user_name', data.name);
      await AsyncStorage.setItem('user_role', data.role || 'user');
      // Send OTP
      await fetch(`${BACKEND_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
          <TouchableOpacity testID="register-back-btn" style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <Text style={styles.title}>Create Account</Text>
          <View style={styles.roleBadge}>
            <Ionicons name={role === 'doctor' ? 'medkit' : role === 'vendor' ? 'storefront' : 'person'} size={14} color={COLORS.brandPrimary} />
            <Text style={styles.roleText}>Registering as {roleLabel}</Text>
          </View>

          {/* Social Auth */}
          <View style={styles.socialSection}>
            <TouchableOpacity testID="google-auth-btn" style={styles.socialBtn} onPress={() => handleSocialAuth('google')}>
              <Ionicons name="logo-google" size={22} color="#DB4437" />
              <Text style={styles.socialText}>Continue with Google</Text>
            </TouchableOpacity>
            <TouchableOpacity testID="apple-auth-btn" style={styles.socialBtn} onPress={() => handleSocialAuth('apple')}>
              <Ionicons name="logo-apple" size={22} color="#000000" />
              <Text style={styles.socialText}>Continue with Apple</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or fill in details</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Form */}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.inputWrap}>
            <Ionicons name="person-outline" size={20} color={COLORS.textTertiary} />
            <TextInput testID="register-name" style={styles.input} placeholder="Full Name" placeholderTextColor={COLORS.textTertiary} value={name} onChangeText={setName} />
          </View>

          <View style={styles.inputWrap}>
            <Ionicons name="mail-outline" size={20} color={COLORS.textTertiary} />
            <TextInput testID="register-email" style={styles.input} placeholder="Email Address" placeholderTextColor={COLORS.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>

          <View style={styles.inputWrap}>
            <Ionicons name="call-outline" size={20} color={COLORS.textTertiary} />
            <TextInput testID="register-phone" style={styles.input} placeholder="Phone Number" placeholderTextColor={COLORS.textTertiary} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          </View>

          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textTertiary} />
            <TextInput testID="register-password" style={styles.input} placeholder="Password" placeholderTextColor={COLORS.textTertiary} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
              <Ionicons name={showPass ? 'eye' : 'eye-off'} size={20} color={COLORS.textTertiary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity testID="register-submit-btn" style={styles.registerBtn} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.registerBtnText}>Create Account</Text>}
          </TouchableOpacity>

          <TouchableOpacity testID="go-to-login" onPress={() => router.push('/login')} style={styles.loginLink}>
            <Text style={styles.loginText}>Already have an account? <Text style={styles.loginBold}>Sign In</Text></Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: 24, paddingBottom: 40 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.textPrimary, marginTop: 20 },
  roleBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundTertiary, alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 10, gap: 6 },
  roleText: { fontSize: 13, fontWeight: '600', color: COLORS.brandPrimary },
  socialSection: { marginTop: 24, gap: 12 },
  socialBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, height: 54, gap: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  socialText: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, fontSize: 13, color: COLORS.textTertiary, fontWeight: '500' },
  errorText: { fontSize: 13, color: COLORS.error, marginBottom: 12, fontWeight: '600' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, paddingHorizontal: 16, height: 54, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  input: { flex: 1, marginLeft: 10, fontSize: 15, color: COLORS.textPrimary },
  registerBtn: { backgroundColor: COLORS.brandPrimary, borderRadius: 16, height: 56, alignItems: 'center', justifyContent: 'center', marginTop: 8, shadowColor: COLORS.brandPrimary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  registerBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  loginLink: { alignItems: 'center', marginTop: 20 },
  loginText: { fontSize: 14, color: COLORS.textSecondary },
  loginBold: { fontWeight: '700', color: COLORS.brandPrimary },
});
