import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ActivityIndicator, Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, BACKEND_URL } from '../constants/theme';

export default function OTPVerifyScreen() {
  const router = useRouter();
  const { phone, userId } = useLocalSearchParams<{ phone: string; userId: string }>();
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const handleOtpChange = (text: string, idx: number) => {
    const newOtp = [...otp];
    newOtp[idx] = text;
    setOtp(newOtp);
    if (text && idx < 3) inputs.current[idx + 1]?.focus();
    if (!text && idx > 0) inputs.current[idx - 1]?.focus();
  };

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const verifyOtp = async () => {
    const code = otp.join('');
    if (code.length < 4) { setError('Enter complete OTP'); shake(); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp: code, user_id: userId }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || 'Invalid OTP'); shake(); setLoading(false); return; }
      setSuccess(true);
      setTimeout(() => router.replace('/(tabs)'), 1200);
    } catch (e) { setError('Connection error'); shake(); }
    finally { setLoading(false); }
  };

  const resendOtp = async () => {
    try {
      await fetch(`${BACKEND_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, user_id: userId }),
      });
      setError('');
    } catch (e) {}
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.content}>
          <TouchableOpacity testID="otp-back-btn" style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <View style={styles.iconCircle}>
            <Ionicons name={success ? 'checkmark-circle' : 'shield-checkmark'} size={48} color={success ? COLORS.success : COLORS.brandPrimary} />
          </View>

          <Text style={styles.title}>{success ? 'Verified!' : 'Verify Phone'}</Text>
          <Text style={styles.subtitle}>
            {success ? 'Your phone has been verified successfully' : `Enter the 4-digit code sent to ${phone || 'your phone'}`}
          </Text>

          {!success && (
            <>
              <Animated.View style={[styles.otpRow, { transform: [{ translateX: shakeAnim }] }]}>
                {otp.map((digit, i) => (
                  <TextInput
                    key={i}
                    ref={(ref) => { inputs.current[i] = ref; }}
                    testID={`otp-input-${i}`}
                    style={[styles.otpInput, digit ? styles.otpInputFilled : null, error ? styles.otpInputError : null]}
                    value={digit}
                    onChangeText={(text) => handleOtpChange(text.slice(-1), i)}
                    keyboardType="number-pad"
                    maxLength={1}
                    selectTextOnFocus
                  />
                ))}
              </Animated.View>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <TouchableOpacity testID="verify-otp-btn" style={styles.verifyBtn} onPress={verifyOtp} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.verifyBtnText}>Verify</Text>}
              </TouchableOpacity>

              <TouchableOpacity testID="resend-otp-btn" onPress={resendOtp} style={styles.resendBtn}>
                <Text style={styles.resendText}>Didn't receive code? <Text style={styles.resendBold}>Resend</Text></Text>
              </TouchableOpacity>
            </>
          )}

          {success && (
            <View style={styles.successIcon}>
              <Ionicons name="checkmark-done-circle" size={80} color={COLORS.success} />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, paddingHorizontal: 24 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 40 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginTop: 20 },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', marginTop: 8, marginBottom: 32, lineHeight: 22 },
  otpRow: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  otpInput: { width: 60, height: 64, borderRadius: 16, backgroundColor: COLORS.backgroundSecondary, borderWidth: 2, borderColor: COLORS.border, fontSize: 24, fontWeight: '800', textAlign: 'center', color: COLORS.textPrimary },
  otpInputFilled: { borderColor: COLORS.brandPrimary, backgroundColor: '#F5F0FF' },
  otpInputError: { borderColor: COLORS.error },
  errorText: { fontSize: 13, color: COLORS.error, textAlign: 'center', marginTop: 12, fontWeight: '600' },
  verifyBtn: { backgroundColor: COLORS.brandPrimary, borderRadius: 16, height: 56, alignItems: 'center', justifyContent: 'center', marginTop: 32, shadowColor: COLORS.brandPrimary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  verifyBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  resendBtn: { alignItems: 'center', marginTop: 24 },
  resendText: { fontSize: 14, color: COLORS.textSecondary },
  resendBold: { fontWeight: '700', color: COLORS.brandPrimary },
  successIcon: { alignItems: 'center', marginTop: 40 },
});
