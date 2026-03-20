import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, Alert, Platform, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING } from '../constants/theme';

const PAYMENT_METHODS = [
  { id: 'card', icon: 'card', label: 'Credit/Debit Card', desc: 'Visa, Mastercard, Amex' },
  { id: 'upi', icon: 'phone-portrait', label: 'UPI', desc: 'Google Pay, PhonePe, Paytm' },
  { id: 'wallet', icon: 'wallet', label: 'QureFlo Wallet', desc: 'Pay from wallet balance' },
  { id: 'netbanking', icon: 'business', label: 'Net Banking', desc: 'All major banks supported' },
  { id: 'cod', icon: 'cash', label: 'Cash on Delivery', desc: 'Pay when you receive' },
];

export default function PaymentCheckoutScreen() {
  const router = useRouter();
  const { amount, orderId } = useLocalSearchParams<{ amount: string; orderId: string }>();
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const handlePayment = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
    }, 2000);
  };

  if (success) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successView}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={80} color="#10B981" />
          </View>
          <Text style={styles.successTitle}>Payment Successful!</Text>
          <Text style={styles.successAmount}>${amount || '0.00'}</Text>
          <Text style={styles.successSub}>Your order has been placed successfully</Text>
          <View style={styles.successDetails}>
            <View style={styles.successRow}>
              <Text style={styles.successLabel}>Order ID</Text>
              <Text style={styles.successValue}>#{(orderId || 'ORD001').slice(0, 8)}</Text>
            </View>
            <View style={styles.successRow}>
              <Text style={styles.successLabel}>Payment Method</Text>
              <Text style={styles.successValue}>{PAYMENT_METHODS.find(m => m.id === selectedMethod)?.label}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.doneBtn} onPress={() => router.push('/(tabs)')}>
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.trackBtn} onPress={() => router.push({ pathname: '/order-tracking', params: { orderId: orderId || 'demo' } })}>
            <Ionicons name="location" size={18} color={COLORS.brandPrimary} />
            <Text style={styles.trackBtnText}>Track Order</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Payment</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* Amount */}
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Total Amount</Text>
          <Text style={styles.amountValue}>${amount || '0.00'}</Text>
        </View>

        {/* Payment Methods */}
        <Text style={styles.sectionTitle}>Select Payment Method</Text>
        {PAYMENT_METHODS.map(method => (
          <TouchableOpacity
            key={method.id}
            style={[styles.methodCard, selectedMethod === method.id && styles.methodCardActive]}
            onPress={() => setSelectedMethod(method.id)}
          >
            <View style={[styles.methodIcon, { backgroundColor: selectedMethod === method.id ? COLORS.brandPrimary + '15' : COLORS.backgroundTertiary }]}>
              <Ionicons name={method.icon as any} size={22} color={selectedMethod === method.id ? COLORS.brandPrimary : COLORS.textSecondary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.methodLabel, selectedMethod === method.id && styles.methodLabelActive]}>{method.label}</Text>
              <Text style={styles.methodDesc}>{method.desc}</Text>
            </View>
            <View style={[styles.radio, selectedMethod === method.id && styles.radioActive]}>
              {selectedMethod === method.id && <View style={styles.radioDot} />}
            </View>
          </TouchableOpacity>
        ))}

        {/* Card Details */}
        {selectedMethod === 'card' && (
          <View style={styles.detailsCard}>
            <Text style={styles.detailsTitle}>Card Details</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="card-outline" size={18} color={COLORS.textTertiary} />
              <TextInput style={styles.input} placeholder="Card Number" placeholderTextColor={COLORS.textTertiary} value={cardNumber} onChangeText={setCardNumber} keyboardType="number-pad" maxLength={19} />
            </View>
            <View style={styles.inputRow}>
              <View style={[styles.inputWrap, { flex: 1 }]}>
                <TextInput style={styles.input} placeholder="MM/YY" placeholderTextColor={COLORS.textTertiary} value={expiry} onChangeText={setExpiry} maxLength={5} />
              </View>
              <View style={[styles.inputWrap, { flex: 1 }]}>
                <Ionicons name="lock-closed-outline" size={16} color={COLORS.textTertiary} />
                <TextInput style={styles.input} placeholder="CVV" placeholderTextColor={COLORS.textTertiary} value={cvv} onChangeText={setCvv} keyboardType="number-pad" maxLength={4} secureTextEntry />
              </View>
            </View>
          </View>
        )}

        {selectedMethod === 'upi' && (
          <View style={styles.detailsCard}>
            <Text style={styles.detailsTitle}>UPI Details</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="phone-portrait-outline" size={18} color={COLORS.textTertiary} />
              <TextInput style={styles.input} placeholder="Enter UPI ID (e.g. name@upi)" placeholderTextColor={COLORS.textTertiary} value={upiId} onChangeText={setUpiId} autoCapitalize="none" />
            </View>
          </View>
        )}

        {/* Security badge */}
        <View style={styles.securityBadge}>
          <Ionicons name="shield-checkmark" size={16} color="#10B981" />
          <Text style={styles.securityText}>256-bit SSL encrypted payment</Text>
        </View>

        <TouchableOpacity style={styles.payBtn} onPress={handlePayment} disabled={processing}>
          {processing ? <ActivityIndicator color="#FFFFFF" /> : (
            <View style={styles.payBtnInner}>
              <Ionicons name="lock-closed" size={18} color="#FFFFFF" />
              <Text style={styles.payBtnText}>Pay ${amount || '0.00'}</Text>
            </View>
          )}
        </TouchableOpacity>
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
  amountCard: { backgroundColor: COLORS.brandPrimary, borderRadius: 20, padding: 24, marginHorizontal: SPACING.md, marginBottom: 20, alignItems: 'center' },
  amountLabel: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  amountValue: { fontSize: 36, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, paddingHorizontal: SPACING.md, marginBottom: 10 },
  methodCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 14, marginHorizontal: SPACING.md, marginBottom: 8, borderWidth: 1.5, borderColor: 'transparent' },
  methodCardActive: { borderColor: COLORS.brandPrimary },
  methodIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  methodLabel: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  methodLabelActive: { color: COLORS.brandPrimary },
  methodDesc: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: COLORS.brandPrimary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.brandPrimary },
  detailsCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 16, marginHorizontal: SPACING.md, marginBottom: 12, marginTop: 4 },
  detailsTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: 14, paddingHorizontal: 14, height: 50, marginBottom: 8, gap: 8 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  securityBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12 },
  securityText: { fontSize: 12, color: '#10B981', fontWeight: '600' },
  payBtn: { backgroundColor: COLORS.brandPrimary, borderRadius: 16, height: 56, alignItems: 'center', justifyContent: 'center', marginHorizontal: SPACING.md, shadowColor: COLORS.brandPrimary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  payBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  payBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  successView: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  successIcon: { marginBottom: 16 },
  successTitle: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  successAmount: { fontSize: 36, fontWeight: '800', color: '#10B981', marginTop: 4 },
  successSub: { fontSize: 14, color: COLORS.textSecondary, marginTop: 8, textAlign: 'center' },
  successDetails: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 16, width: '100%', marginTop: 20, gap: 10 },
  successRow: { flexDirection: 'row', justifyContent: 'space-between' },
  successLabel: { fontSize: 13, color: COLORS.textSecondary },
  successValue: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  doneBtn: { backgroundColor: COLORS.brandPrimary, paddingHorizontal: 40, paddingVertical: 14, borderRadius: 16, marginTop: 24 },
  doneBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  trackBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 },
  trackBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.brandPrimary },
});
