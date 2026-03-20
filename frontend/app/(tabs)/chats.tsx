import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  TextInput, ActivityIndicator, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../../constants/theme';

const FILTERS = [
  { id: '', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
];

export default function ChatsScreen() {
  const router = useRouter();
  const [conversations, setConversations] = useState<any[]>([]);
  const [filteredConvos, setFilteredConvos] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  const fetchConversations = async () => {
    try {
      const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
      const res = await fetch(`${BACKEND_URL}/api/conversations?user_id=${userId}`);
      const data = await res.json();
      setConversations(data);
      setFilteredConvos(data);
    } catch (e) { console.log(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchConversations(); }, []);

  useEffect(() => {
    let filtered = conversations;
    if (searchQuery) {
      filtered = filtered.filter(c => c.doctor_name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (activeFilter) {
      const now = new Date();
      filtered = filtered.filter(c => {
        const updated = new Date(c.updated_at);
        const diffMs = now.getTime() - updated.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);
        if (activeFilter === 'today') return diffDays < 1;
        if (activeFilter === 'week') return diffDays < 7;
        if (activeFilter === 'month') return diffDays < 30;
        return true;
      });
    }
    setFilteredConvos(filtered);
  }, [searchQuery, activeFilter, conversations]);

  const getTimeAgo = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h`;
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const renderConversation = ({ item }: { item: any }) => (
    <TouchableOpacity
      testID={`chat-${item.id}`}
      style={styles.chatCard}
      onPress={() => {
        const p = new URLSearchParams({ conversationId: item.id, doctorName: item.doctor_name, doctorId: item.doctor_id });
        router.push(`/chat?${p.toString()}`);
      }}
      activeOpacity={0.7}
    >
      <View style={styles.chatAvatar}>
        <Text style={styles.chatInitials}>{item.doctor_name?.split(' ').slice(0, 2).map((n: string) => n[0]).join('')}</Text>
        <View style={styles.onlineDot} />
      </View>
      <View style={styles.chatContent}>
        <View style={styles.chatTopRow}>
          <Text style={styles.chatName}>{item.doctor_name}</Text>
          <Text style={styles.chatTime}>{getTimeAgo(item.updated_at)}</Text>
        </View>
        <View style={styles.chatBottomRow}>
          <Text style={styles.chatMessage} numberOfLines={1}>{item.last_message}</Text>
          {item.unread_count > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unread_count}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <TouchableOpacity testID="new-chat-btn" style={styles.newChatBtn} onPress={() => router.push('/(tabs)/doctors')}>
          <Ionicons name="create-outline" size={22} color={COLORS.brandPrimary} />
        </TouchableOpacity>
      </View>

      {/* Search & Filter */}
      <View style={styles.searchRow}>
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={COLORS.textTertiary} />
          <TextInput
            testID="chat-search"
            style={styles.searchInput}
            placeholder="Search conversations..."
            placeholderTextColor={COLORS.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity testID="chat-filter-btn" style={[styles.filterBtn, showFilter && styles.filterBtnActive]} onPress={() => setShowFilter(!showFilter)}>
          <Ionicons name="filter" size={20} color={showFilter ? '#FFFFFF' : COLORS.brandPrimary} />
        </TouchableOpacity>
      </View>

      {/* Filter Row */}
      {showFilter && (
        <View style={styles.filterRow}>
          {FILTERS.map((f) => (
            <TouchableOpacity key={f.id} testID={`chat-filter-${f.id || 'all'}`} style={[styles.filterChip, activeFilter === f.id && styles.filterChipActive]} onPress={() => setActiveFilter(f.id)}>
              <Text style={[styles.filterText, activeFilter === f.id && styles.filterTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Chat features info */}
      <View style={styles.featuresRow}>
        <View style={styles.featureChip}>
          <Ionicons name="image-outline" size={14} color={COLORS.brandPrimary} />
          <Text style={styles.featureText}>Photos</Text>
        </View>
        <View style={styles.featureChip}>
          <Ionicons name="document-outline" size={14} color={COLORS.brandPrimary} />
          <Text style={styles.featureText}>Files</Text>
        </View>
        <View style={styles.featureChip}>
          <Ionicons name="videocam-outline" size={14} color={COLORS.brandPrimary} />
          <Text style={styles.featureText}>Video Call</Text>
        </View>
        <View style={styles.featureChip}>
          <Ionicons name="mic-outline" size={14} color={COLORS.brandPrimary} />
          <Text style={styles.featureText}>Voice</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.brandPrimary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filteredConvos}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchConversations(); }} tintColor={COLORS.brandPrimary} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="chatbubbles-outline" size={48} color={COLORS.textTertiary} />
              <Text style={styles.emptyTitle}>No conversations yet</Text>
              <Text style={styles.emptySub}>Book an appointment to start chatting with a doctor</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary },
  newChatBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  searchRow: { flexDirection: 'row', paddingHorizontal: SPACING.md, marginBottom: SPACING.sm, gap: 10 },
  searchWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, paddingHorizontal: 14, height: 46 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: COLORS.textPrimary },
  filterBtn: { width: 46, height: 46, borderRadius: 14, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center' },
  filterBtnActive: { backgroundColor: COLORS.brandPrimary },
  filterRow: { flexDirection: 'row', paddingHorizontal: SPACING.md, marginBottom: SPACING.sm, gap: 8 },
  filterChip: { backgroundColor: COLORS.backgroundSecondary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  filterChipActive: { backgroundColor: COLORS.brandPrimary },
  filterText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  filterTextActive: { color: '#FFFFFF' },
  featuresRow: { flexDirection: 'row', paddingHorizontal: SPACING.md, marginBottom: SPACING.sm, gap: 8 },
  featureChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundTertiary, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, gap: 4 },
  featureText: { fontSize: 11, fontWeight: '600', color: COLORS.brandPrimary },
  chatCard: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border + '50' },
  chatAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginRight: 12, position: 'relative' },
  chatInitials: { fontSize: 18, fontWeight: '700', color: COLORS.brandPrimary },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.success, borderWidth: 2, borderColor: COLORS.background },
  chatContent: { flex: 1 },
  chatTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  chatName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  chatTime: { fontSize: 12, color: COLORS.textTertiary },
  chatBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chatMessage: { fontSize: 13, color: COLORS.textSecondary, flex: 1, marginRight: 8 },
  unreadBadge: { minWidth: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  emptyState: { alignItems: 'center', marginTop: 60, padding: 20 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
});
