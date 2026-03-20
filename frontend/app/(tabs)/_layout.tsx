import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../../constants/theme';

export default function TabLayout() {
  const router = useRouter();
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: COLORS.brandPrimary,
          tabBarInactiveTintColor: COLORS.textTertiary,
          tabBarLabelStyle: styles.tabLabel,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, focused }) => (
          <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
          </View>
        ) }} />
        <Tabs.Screen name="appointments" options={{ title: 'Booking', tabBarIcon: ({ color, focused }) => (
          <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
            <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={22} color={color} />
          </View>
        ) }} />
        <Tabs.Screen name="instamed" options={{ title: 'InstaMed', tabBarIcon: ({ color, focused }) => (
          <View style={[styles.instamedIcon, focused && styles.instamedIconActive]}>
            <Ionicons name="flash" size={24} color={focused ? '#FFFFFF' : COLORS.brandPrimary} />
          </View>
        ) }} />
        <Tabs.Screen name="chats" options={{ title: 'Chat', tabBarIcon: ({ color, focused }) => (
          <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
            <Ionicons name={focused ? 'chatbubbles' : 'chatbubbles-outline'} size={22} color={color} />
          </View>
        ) }} />
        <Tabs.Screen name="categories" options={{ title: 'Category', tabBarIcon: ({ color, focused }) => (
          <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
            <Ionicons name={focused ? 'grid' : 'grid-outline'} size={22} color={color} />
          </View>
        ) }} />
        <Tabs.Screen name="pharmacy" options={{ href: null }} />
        <Tabs.Screen name="doctors" options={{ href: null }} />
        <Tabs.Screen name="profile" options={{ href: null }} />
      </Tabs>
      {/* AskNursy FAB */}
      <TouchableOpacity testID="ask-nursy-fab" style={styles.fab} onPress={() => router.push('/chat')} activeOpacity={0.85}>
        <Ionicons name="chatbubble-ellipses" size={24} color="#FFFFFF" />
        <Text style={styles.fabLabel}>AskNursy</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    height: 72,
    paddingBottom: 10,
    paddingTop: 8,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    position: 'absolute',
    shadowColor: COLORS.brandPrimary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 12,
  },
  tabLabel: { fontSize: 10, fontWeight: '600', marginTop: 2 },
  iconWrap: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconWrapActive: { backgroundColor: COLORS.brandPrimary + '12' },
  instamedIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  instamedIconActive: { backgroundColor: COLORS.brandPrimary },
  fab: {
    position: 'absolute',
    bottom: 85,
    right: 16,
    backgroundColor: COLORS.brandPrimary,
    borderRadius: 28,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    shadowColor: COLORS.brandPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 999,
  },
  fabLabel: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
