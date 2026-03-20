import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, ActivityIndicator, RefreshControl, KeyboardAvoidingView, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../constants/theme';

export default function WalletScreen() {
  const router = useRouter();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [topping, setTopping] = useState(false);

  const fetchData = async () => {
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      const [walletRes, pmRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/wallet?user_id=${userId}`),
        fetch(`${BACKEND_URL}/api/payment-methods?user_id=${userId}`),
      ]);
      const wallet = await walletRes.json();
      setBalance(wallet.balance || 0);
      setTransactions(wallet.transactions || []);
      setPaymentMethods(await pmRes.json());
    } catch (e) { console.log(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleTopUp = async () => {
    const amt = parseFloat(topUpAmount);
    if (!amt || amt <= 0) return;
    setTopping(true);
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      await fetch(`${BACKEND_URL}/api/wallet/topup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, amount: amt, method: selectedMethod }),
      });
      setTopUpAmount('');
      setShowTopUp(false);
      fetchData();
    } catch (e) { console.log(e); }
    finally { setTopping(false); }
  };

  const QUICK_AMOUNTS = [50, 100, 200, 500];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.brandPrimary} />}
        >
          <View style={styles.header}>
            <TouchableOpacity testID="wallet-back-btn" style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>My Wallet</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Balance Card */}
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
            <TouchableOpacity testID="add-money-btn" style={styles.addMoneyBtn} onPress={() => setShowTopUp(!showTopUp)}>
              <Ionicons name="add-circle" size={20} color="#FFFFFF" />
              <Text style={styles.addMoneyText}>Add Money</Text>
            </TouchableOpacity>
          </View>

          {/* Top Up Section */}
          {showTopUp && (
            <View style={styles.topUpCard}>
              <Text style={styles.topUpTitle}>Add Money to Wallet</Text>
              <View style={styles.amountInput}>
                <Text style={styles.currencySign}>$</Text>
                <TextInput
                  testID="topup-amount-input"
                  style={styles.amountField}
                  placeholder="0.00"
                  placeholderTextColor={COLORS.textTertiary}
                  value={topUpAmount}
                  onChangeText={setTopUpAmount}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.quickAmounts}>
                {QUICK_AMOUNTS.map((amt) => (
                  <TouchableOpacity key={amt} testID={`quick-amount-${amt}`} style={[styles.quickAmtBtn, topUpAmount === amt.toString() && styles.quickAmtActive]} onPress={() => setTopUpAmount(amt.toString())}>
                    <Text style={[styles.quickAmtText, topUpAmount === amt.toString() && styles.quickAmtTextActive]}>${amt}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.methodLabel}>Payment Method</Text>
              <View style={styles.methodsRow}>
                {[{ id: 'card', icon: 'card', label: 'Card' }, { id: 'upi', icon: 'phone-portrait', label: 'UPI' }, { id: 'bank', icon: 'business', label: 'Bank' }].map((m) => (
                  <TouchableOpacity key={m.id} testID={`method-${m.id}`} style={[styles.methodBtn, selectedMethod === m.id && styles.methodBtnActive]} onPress={() => setSelectedMethod(m.id)}>
                    <Ionicons name={m.icon as any} size={20} color={selectedMethod === m.id ? '#FFFFFF' : COLORS.brandPrimary} />
                    <Text style={[styles.methodText, selectedMethod === m.id && styles.methodTextActive]}>{m.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity testID="confirm-topup-btn" style={styles.topUpBtn} onPress={handleTopUp} disabled={topping}>
                {topping ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.topUpBtnText}>Add ${topUpAmount || '0'}</Text>}
              </TouchableOpacity>
            </View>
          )}

          {/* Saved Payment Methods */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Saved Payment Methods</Text>
          </View>
          {paymentMethods.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="card-outline" size={32} color={COLORS.textTertiary} />
              <Text style={styles.emptyText}>No saved payment methods</Text>
            </View>
          ) : (
            paymentMethods.map((pm: any, i: number) => (
              <View key={i} style={styles.pmCard}>
                <Ionicons name={pm.method_type === 'card' ? 'card' : 'phone-portrait'} size={22} color={COLORS.brandPrimary} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.pmTitle}>{pm.method_type === 'card' ? `${pm.card_brand} ••••${pm.card_last4}` : pm.upi_id}</Text>
                  <Text style={styles.pmSub}>{pm.is_default ? 'Default' : pm.method_type}</Text>
                </View>
              </View>
            ))
          )}

          {/* Transactions */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Past Transactions</Text>
          </View>
          {transactions.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="receipt-outline" size={32} color={COLORS.textTertiary} />
              <Text style={styles.emptyText}>No transactions yet</Text>
            </View>
          ) : (
            transactions.map((txn: any, i: number) => (
              <View key={i} style={styles.txnCard}>
                <View style={[styles.txnIcon, { backgroundColor: txn.type === 'credit' ? '#10B98115' : '#EF444415' }]}>
                  <Ionicons name={txn.type === 'credit' ? 'arrow-down' : 'arrow-up'} size={18} color={txn.type === 'credit' ? COLORS.success : COLORS.error} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txnTitle}>{txn.description}</Text>
                  <Text style={styles.txnDate}>{new Date(txn.timestamp).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.txnAmount, { color: txn.type === 'credit' ? COLORS.success : COLORS.error }]}>
                  {txn.type === 'credit' ? '+' : '-'}${txn.amount.toFixed(2)}
                </Text>
              </View>
            ))
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.md },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: FONT_SIZES.h3, fontWeight: '700', color: COLORS.textPrimary },
  balanceCard: { backgroundColor: COLORS.brandPrimary, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: SPACING.lg },
  balanceLabel: { fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  balanceAmount: { fontSize: 42, fontWeight: '800', color: '#FFFFFF', marginVertical: 8 },
  addMoneyBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24, gap: 8 },
  addMoneyText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  topUpCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 20, padding: 20, marginBottom: SPACING.lg, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  topUpTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16 },
  amountInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: 14, paddingHorizontal: 16, height: 56, marginBottom: 12 },
  currencySign: { fontSize: 24, fontWeight: '800', color: COLORS.brandPrimary },
  amountField: { flex: 1, marginLeft: 8, fontSize: 24, fontWeight: '700', color: COLORS.textPrimary },
  quickAmounts: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  quickAmtBtn: { flex: 1, backgroundColor: COLORS.background, borderRadius: 12, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  quickAmtActive: { backgroundColor: COLORS.brandPrimary, borderColor: COLORS.brandPrimary },
  quickAmtText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  quickAmtTextActive: { color: '#FFFFFF' },
  methodLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 },
  methodsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  methodBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background, borderRadius: 12, paddingVertical: 12, gap: 6, borderWidth: 1, borderColor: COLORS.border },
  methodBtnActive: { backgroundColor: COLORS.brandPrimary, borderColor: COLORS.brandPrimary },
  methodText: { fontSize: 13, fontWeight: '600', color: COLORS.brandPrimary },
  methodTextActive: { color: '#FFFFFF' },
  topUpBtn: { backgroundColor: COLORS.brandPrimary, borderRadius: 14, height: 52, alignItems: 'center', justifyContent: 'center' },
  topUpBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  sectionHeader: { marginBottom: SPACING.sm, marginTop: SPACING.sm },
  sectionTitle: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary },
  emptyCard: { backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: SPACING.sm },
  emptyText: { fontSize: 14, color: COLORS.textTertiary, marginTop: 8 },
  pmCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 16, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  pmTitle: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  pmSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2, textTransform: 'capitalize' },
  txnCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 14, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  txnIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  txnTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  txnDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  txnAmount: { fontSize: 16, fontWeight: '700' },
});
