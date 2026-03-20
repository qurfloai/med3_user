import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator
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

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill all fields'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
          <Text style={styles.title}>Welcome{'\n'}Back</Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.inputWrap}>
            <Ionicons name="mail-outline" size={20} color={COLORS.textTertiary} />
            <TextInput testID="login-email" style={styles.input} placeholder="Email Address" placeholderTextColor={COLORS.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textTertiary} />
            <TextInput testID="login-password" style={styles.input} placeholder="Password" placeholderTextColor={COLORS.textTertiary} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
              <Ionicons name={showPass ? 'eye' : 'eye-off'} size={20} color={COLORS.textTertiary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.forgotBtn}><Text style={styles.forgotText}>Forgot Password?</Text></TouchableOpacity>

          <TouchableOpacity testID="login-submit-btn" style={styles.loginBtn} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.loginBtnText}>Sign In</Text>}
          </TouchableOpacity>

          {/* Social */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>
          <View style={styles.socialRow}>
            <TouchableOpacity testID="login-google" style={styles.socialBtn}><Ionicons name="logo-google" size={24} color="#DB4437" /></TouchableOpacity>
            <TouchableOpacity testID="login-apple" style={styles.socialBtn}><Ionicons name="logo-apple" size={24} color="#000000" /></TouchableOpacity>
          </View>

          <TouchableOpacity testID="go-to-register" onPress={() => router.push('/role-select')} style={styles.registerLink}>
            <Text style={styles.registerText}>Don't have an account? <Text style={styles.registerBold}>Sign Up</Text></Text>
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
  title: { fontSize: 36, fontWeight: '800', color: COLORS.textPrimary, marginTop: 24, lineHeight: 44 },
  subtitle: { fontSize: 16, color: COLORS.textSecondary, marginTop: 8, marginBottom: 32 },
  errorText: { fontSize: 13, color: COLORS.error, marginBottom: 12, fontWeight: '600' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, paddingHorizontal: 16, height: 54, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  input: { flex: 1, marginLeft: 10, fontSize: 15, color: COLORS.textPrimary },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 20 },
  forgotText: { fontSize: 13, fontWeight: '600', color: COLORS.brandPrimary },
  loginBtn: { backgroundColor: COLORS.brandPrimary, borderRadius: 16, height: 56, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.brandPrimary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  loginBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, fontSize: 13, color: COLORS.textTertiary },
  socialRow: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
  socialBtn: { width: 56, height: 56, borderRadius: 16, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  registerLink: { alignItems: 'center', marginTop: 24 },
  registerText: { fontSize: 14, color: COLORS.textSecondary },
  registerBold: { fontWeight: '700', color: COLORS.brandPrimary },
});
