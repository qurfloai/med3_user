import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../constants/theme';

export default function CartScreen() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);

  const fetchCart = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/cart?user_id=default_user`);
      const data = await res.json();
      setCartItems(data.items || []);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCart(); }, []);

  const updateQuantity = async (medicineId: string, delta: number) => {
    const updated = cartItems.map(item => {
      if (item.medicine_id === medicineId) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0);
    
    setCartItems(updated);
    await fetch(`${BACKEND_URL}/api/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: 'default_user', items: updated }),
    });
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cartItems.length > 0 ? 2.99 : 0;
  const total = subtotal + deliveryFee;

  const placeOrder = async (isInstamed: boolean) => {
    setOrdering(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 'default_user',
          items: cartItems,
          total: isInstamed ? total + 3.99 : total,
          address: '123 Health Street',
          is_instamed: isInstamed,
        }),
      });
      const data = await res.json();
      const orderTotal = isInstamed ? total + 3.99 : total;
      setCartItems([]);
      router.push({ pathname: '/payment-checkout', params: { amount: orderTotal.toFixed(2), orderId: data.id || 'demo' } });
    } catch (e) { console.log(e); }
    finally { setOrdering(false); }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View testID={`cart-item-${item.medicine_id}`} style={styles.itemCard}>
      <View style={styles.itemIcon}>
        <Ionicons name="medkit" size={24} color={COLORS.brandPrimary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
      </View>
      <View style={styles.qtyRow}>
        <TouchableOpacity testID={`qty-minus-${item.medicine_id}`} style={styles.qtyBtn} onPress={() => updateQuantity(item.medicine_id, -1)}>
          <Ionicons name="remove" size={16} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity testID={`qty-plus-${item.medicine_id}`} style={styles.qtyBtn} onPress={() => updateQuantity(item.medicine_id, 1)}>
          <Ionicons name="add" size={16} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.brandPrimary} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="cart-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>My Cart</Text>
        <View style={{ width: 40 }} />
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="cart-outline" size={64} color={COLORS.textTertiary} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>Add medicines from the pharmacy</Text>
          <TouchableOpacity testID="browse-meds-btn" style={styles.browseBtn} onPress={() => router.push('/pharmacy')}>
            <Text style={styles.browseBtnText}>Browse Medicines</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            renderItem={renderItem}
            keyExtractor={(item) => item.medicine_id}
            contentContainerStyle={{ paddingHorizontal: SPACING.md }}
            showsVerticalScrollIndicator={false}
          />

          {/* Summary */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>${deliveryFee.toFixed(2)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>

            <TouchableOpacity
              testID="place-order-btn"
              style={styles.orderBtn}
              onPress={() => placeOrder(false)}
              disabled={ordering}
            >
              {ordering ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.orderBtnText}>Place Order • ${total.toFixed(2)}</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              testID="instamed-order-btn"
              style={styles.instamedBtn}
              onPress={() => placeOrder(true)}
              disabled={ordering}
            >
              <Ionicons name="flash" size={18} color={COLORS.brandPrimary} />
              <Text style={styles.instamedBtnText}>InstaMed Express (+$3.99)</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: FONT_SIZES.h3, fontWeight: '700', color: COLORS.textPrimary },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 100 },
  emptyTitle: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary, marginTop: 16 },
  emptySub: { fontSize: FONT_SIZES.bodySm, color: COLORS.textSecondary, marginTop: 4 },
  browseBtn: { backgroundColor: COLORS.brandPrimary, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24, marginTop: 20 },
  browseBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  itemCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: BORDER_RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  itemIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  itemName: { fontSize: FONT_SIZES.bodyMd, fontWeight: '600', color: COLORS.textPrimary },
  itemPrice: { fontSize: FONT_SIZES.bodySm, fontWeight: '700', color: COLORS.brandPrimary, marginTop: 2 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center' },
  qtyText: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary, minWidth: 20, textAlign: 'center' },
  summaryCard: { backgroundColor: COLORS.backgroundSecondary, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 5 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { fontSize: FONT_SIZES.bodySm, color: COLORS.textSecondary },
  summaryValue: { fontSize: FONT_SIZES.bodySm, fontWeight: '600', color: COLORS.textPrimary },
  totalRow: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10, marginTop: 4, marginBottom: 16 },
  totalLabel: { fontSize: FONT_SIZES.bodyLg, fontWeight: '700', color: COLORS.textPrimary },
  totalValue: { fontSize: FONT_SIZES.bodyLg, fontWeight: '800', color: COLORS.brandPrimary },
  orderBtn: { backgroundColor: COLORS.brandPrimary, borderRadius: 16, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  orderBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  instamedBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.backgroundTertiary, borderRadius: 16, height: 48, gap: 8 },
  instamedBtnText: { color: COLORS.brandPrimary, fontWeight: '700', fontSize: 14 },
});
