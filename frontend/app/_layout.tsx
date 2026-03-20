import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="role-select" />
        <Stack.Screen name="register" />
        <Stack.Screen name="login" />
        <Stack.Screen name="otp-verify" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="cart" />
        <Stack.Screen name="chat" />
        <Stack.Screen name="book-appointment" />
        <Stack.Screen name="wallet" />
        <Stack.Screen name="order-history" />
        <Stack.Screen name="addresses" />
        <Stack.Screen name="order-tracking" />
        <Stack.Screen name="medicine-reminders" />
        <Stack.Screen name="prescription-scan" />
        <Stack.Screen name="video-consultation" />
        <Stack.Screen name="payment-checkout" />
        <Stack.Screen name="notifications" />
      </Stack>
    </>
  );
}
