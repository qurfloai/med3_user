import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SPACING, FONT_SIZES, BACKEND_URL } from '../constants/theme';

interface Message {
  id: string;
  content: string;
  sender_type: string;
  sender_name: string;
  message_type: string;
  file_name: string;
  timestamp: string;
}

export default function ChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ conversationId: string; doctorName: string; doctorId: string }>();
  const isAINursy = !params.conversationId;

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (isAINursy) {
      setMessages([{ id: '0', content: "Hi! I'm AskNursy, your AI health assistant. Ask me anything about health, medicines, or wellness!", sender_type: 'doctor', sender_name: 'AskNursy', message_type: 'text', file_name: '', timestamp: new Date().toISOString() }]);
    } else if (params.conversationId) {
      fetchMessages();
    }
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/conversations/${params.conversationId}/messages`);
      const data = await res.json();
      setMessages(data);
    } catch (e) { console.log(e); }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || sending) return;
    const msgText = inputText.trim();
    setInputText('');
    setSending(true);

    if (isAINursy) {
      setMessages(prev => [...prev, { id: Date.now().toString(), content: msgText, sender_type: 'user', sender_name: 'You', message_type: 'text', file_name: '', timestamp: new Date().toISOString() }]);
      try {
        const res = await fetch(`${BACKEND_URL}/api/chat`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: msgText, session_id: 'default' }),
        });
        const data = await res.json();
        setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), content: data.response, sender_type: 'doctor', sender_name: 'AskNursy', message_type: 'text', file_name: '', timestamp: new Date().toISOString() }]);
      } catch (e) {
        setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), content: "Sorry, I couldn't process that. Please try again.", sender_type: 'doctor', sender_name: 'AskNursy', message_type: 'text', file_name: '', timestamp: new Date().toISOString() }]);
      }
    } else {
      try {
        const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
        const userName = (await AsyncStorage.getItem('user_name')) || 'User';
        await fetch(`${BACKEND_URL}/api/conversations/message`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conversation_id: params.conversationId, sender_id: userId, sender_name: userName, sender_type: 'user', content: msgText, message_type: 'text', file_name: '' }),
        });
        fetchMessages();
      } catch (e) { console.log(e); }
    }
    setSending(false);
  };

  const sendAttachment = async (type: string) => {
    setShowAttach(false);
    const content = type === 'image' ? 'Shared a photo' : 'Shared a document';
    const fileName = type === 'image' ? 'photo.jpg' : 'report.pdf';

    if (isAINursy) {
      setMessages(prev => [...prev, { id: Date.now().toString(), content, sender_type: 'user', sender_name: 'You', message_type: type, file_name: fileName, timestamp: new Date().toISOString() }]);
    } else {
      try {
        const userId = (await AsyncStorage.getItem('user_id')) || 'default_user';
        const userName = (await AsyncStorage.getItem('user_name')) || 'User';
        await fetch(`${BACKEND_URL}/api/conversations/message`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conversation_id: params.conversationId, sender_id: userId, sender_name: userName, sender_type: 'user', content, message_type: type, file_name: fileName }),
        });
        fetchMessages();
      } catch (e) { console.log(e); }
    }
  };

  const formatTime = (ts: string) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender_type === 'user';
    return (
      <View style={[styles.msgRow, isUser && styles.msgRowUser]}>
        {!isUser && (
          <View style={styles.botAvatar}>
            <Ionicons name={isAINursy ? 'chatbubble-ellipses' : 'person'} size={14} color="#FFFFFF" />
          </View>
        )}
        <View style={[styles.msgBubble, isUser ? styles.userBubble : styles.botBubble]}>
          {item.message_type !== 'text' && (
            <View style={styles.attachmentBox}>
              <Ionicons name={item.message_type === 'image' ? 'image' : 'document'} size={24} color={isUser ? 'rgba(255,255,255,0.8)' : COLORS.brandPrimary} />
              <Text style={[styles.attachName, isUser && { color: 'rgba(255,255,255,0.9)' }]}>{item.file_name}</Text>
            </View>
          )}
          <Text style={[styles.msgText, isUser && styles.userMsgText]}>{item.content}</Text>
          <Text style={[styles.msgTime, isUser && styles.userMsgTime]}>{formatTime(item.timestamp)}</Text>
        </View>
      </View>
    );
  };

  const QUICK_PROMPTS = ['What helps with headache?', 'Vitamin D benefits', 'How to sleep better?', 'Allergy remedies'];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="chat-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={[styles.headerAvatar, isAINursy && { backgroundColor: COLORS.brandPrimary }]}>
            <Ionicons name={isAINursy ? 'chatbubble-ellipses' : 'person'} size={18} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.headerTitle}>{isAINursy ? 'AskNursy' : params.doctorName}</Text>
            <Text style={styles.headerSub}>{isAINursy ? 'AI Health Assistant' : 'Doctor'}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn}><Ionicons name="call-outline" size={20} color={COLORS.brandPrimary} /></TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}><Ionicons name="videocam-outline" size={20} color={COLORS.brandPrimary} /></TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={10}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={
            isAINursy && messages.length <= 1 ? (
              <View style={styles.quickWrap}>
                <Text style={styles.quickTitle}>Quick Questions</Text>
                <View style={styles.quickGrid}>
                  {QUICK_PROMPTS.map((p, i) => (
                    <TouchableOpacity key={i} testID={`quick-prompt-${i}`} style={styles.quickChip} onPress={() => setInputText(p)}>
                      <Text style={styles.quickChipText}>{p}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null
          }
        />

        {sending && (
          <View style={styles.typingRow}>
            <ActivityIndicator size="small" color={COLORS.brandPrimary} />
            <Text style={styles.typingText}>{isAINursy ? 'AskNursy' : params.doctorName} is typing...</Text>
          </View>
        )}

        {/* Attachment options */}
        {showAttach && (
          <View style={styles.attachRow}>
            <TouchableOpacity testID="attach-image" style={styles.attachBtn} onPress={() => sendAttachment('image')}>
              <View style={[styles.attachIcon, { backgroundColor: '#10B98115' }]}><Ionicons name="image" size={22} color="#10B981" /></View>
              <Text style={styles.attachLabel}>Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity testID="attach-file" style={styles.attachBtn} onPress={() => sendAttachment('file')}>
              <View style={[styles.attachIcon, { backgroundColor: '#3B82F615' }]}><Ionicons name="document" size={22} color="#3B82F6" /></View>
              <Text style={styles.attachLabel}>Document</Text>
            </TouchableOpacity>
            <TouchableOpacity testID="attach-camera" style={styles.attachBtn} onPress={() => sendAttachment('image')}>
              <View style={[styles.attachIcon, { backgroundColor: '#F59E0B15' }]}><Ionicons name="camera" size={22} color="#F59E0B" /></View>
              <Text style={styles.attachLabel}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity testID="attach-location" style={styles.attachBtn}>
              <View style={[styles.attachIcon, { backgroundColor: '#EF444415' }]}><Ionicons name="location" size={22} color="#EF4444" /></View>
              <Text style={styles.attachLabel}>Location</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.inputBar}>
          <TouchableOpacity testID="attach-toggle" style={styles.attachToggle} onPress={() => setShowAttach(!showAttach)}>
            <Ionicons name={showAttach ? 'close' : 'add-circle'} size={26} color={COLORS.brandPrimary} />
          </TouchableOpacity>
          <TextInput
            testID="chat-input"
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={COLORS.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity testID="send-message-btn" style={[styles.sendBtn, (!inputText.trim() || sending) && styles.sendBtnDisabled]} onPress={sendMessage} disabled={!inputText.trim() || sending}>
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: 8, backgroundColor: COLORS.backgroundSecondary, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 10, gap: 10 },
  headerAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary },
  headerActions: { flexDirection: 'row', gap: 6 },
  headerBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  messageList: { padding: SPACING.md, paddingBottom: 10 },
  msgRow: { flexDirection: 'row', marginBottom: 10, alignItems: 'flex-end' },
  msgRowUser: { flexDirection: 'row-reverse' },
  botAvatar: { width: 26, height: 26, borderRadius: 13, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center', marginRight: 6 },
  msgBubble: { maxWidth: '78%', borderRadius: 18, padding: 12 },
  userBubble: { backgroundColor: COLORS.brandPrimary, borderBottomRightRadius: 4 },
  botBubble: { backgroundColor: COLORS.backgroundSecondary, borderBottomLeftRadius: 4 },
  attachmentBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: 12, marginBottom: 6 },
  attachName: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  msgText: { fontSize: 14, color: COLORS.textPrimary, lineHeight: 20 },
  userMsgText: { color: '#FFFFFF' },
  msgTime: { fontSize: 10, color: COLORS.textTertiary, marginTop: 4, textAlign: 'right' },
  userMsgTime: { color: 'rgba(255,255,255,0.6)' },
  quickWrap: { marginBottom: 12 },
  quickTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickChip: { backgroundColor: COLORS.backgroundSecondary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border },
  quickChipText: { fontSize: 13, color: COLORS.brandPrimary, fontWeight: '500' },
  typingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingBottom: 6, gap: 8 },
  typingText: { fontSize: 12, color: COLORS.textSecondary },
  attachRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12, paddingHorizontal: SPACING.md, backgroundColor: COLORS.backgroundSecondary, borderTopWidth: 1, borderTopColor: COLORS.border },
  attachBtn: { alignItems: 'center', gap: 4 },
  attachIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  attachLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 10, paddingVertical: 8, backgroundColor: COLORS.backgroundSecondary, borderTopWidth: 1, borderTopColor: COLORS.border },
  attachToggle: { padding: 6, marginRight: 4 },
  input: { flex: 1, backgroundColor: COLORS.background, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, color: COLORS.textPrimary, maxHeight: 100, marginRight: 8 },
  sendBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { opacity: 0.5 },
});
