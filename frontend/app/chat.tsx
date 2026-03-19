import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, BACKEND_URL } from '../constants/theme';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
}

export default function ChatScreen() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', text: "Hi! I'm AskNursy, your virtual health assistant. How can I help you today? You can ask me about medicines, symptoms, health tips, or anything health-related!", isUser: false, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
  ]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const sendMessage = async () => {
    if (!inputText.trim() || sending) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setSending(true);

    try {
      const res = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.text, session_id: 'default' }),
      });
      const data = await res.json();
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response || 'Sorry, I could not process that.',
        isUser: false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: "I'm having trouble connecting. Please try again.",
        isUser: false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
    }
    finally { setSending(false); }
  };

  const QUICK_PROMPTS = [
    'What can I take for headache?',
    'How to improve sleep?',
    'Vitamin D benefits',
    'Side effects of Ibuprofen',
  ];

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.msgRow, item.isUser && styles.msgRowUser]}>
      {!item.isUser && (
        <View style={styles.botAvatar}>
          <Ionicons name="chatbubble-ellipses" size={16} color="#FFFFFF" />
        </View>
      )}
      <View style={[styles.msgBubble, item.isUser ? styles.userBubble : styles.botBubble]}>
        <Text style={[styles.msgText, item.isUser && styles.userMsgText]}>{item.text}</Text>
        <Text style={[styles.msgTime, item.isUser && styles.userMsgTime]}>{item.timestamp}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity testID="chat-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerAvatar}>
            <Ionicons name="chatbubble-ellipses" size={18} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.headerTitle}>AskNursy</Text>
            <Text style={styles.headerSub}>AI Health Assistant</Text>
          </View>
        </View>
        <View style={styles.onlineDot} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={10}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={
            messages.length <= 1 ? (
              <View style={styles.quickPromptsWrap}>
                <Text style={styles.quickTitle}>Quick Questions</Text>
                <View style={styles.quickGrid}>
                  {QUICK_PROMPTS.map((prompt, i) => (
                    <TouchableOpacity
                      key={i}
                      testID={`quick-prompt-${i}`}
                      style={styles.quickChip}
                      onPress={() => { setInputText(prompt); }}
                    >
                      <Text style={styles.quickChipText}>{prompt}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null
          }
        />

        {sending && (
          <View style={styles.typingRow}>
            <View style={styles.botAvatarSmall}>
              <Ionicons name="chatbubble-ellipses" size={12} color="#FFFFFF" />
            </View>
            <View style={styles.typingBubble}>
              <ActivityIndicator size="small" color={COLORS.brandPrimary} />
              <Text style={styles.typingText}>AskNursy is typing...</Text>
            </View>
          </View>
        )}

        <View style={styles.inputBar}>
          <TextInput
            testID="chat-input"
            style={styles.input}
            placeholder="Ask me anything about health..."
            placeholderTextColor={COLORS.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity
            testID="send-message-btn"
            style={[styles.sendBtn, (!inputText.trim() || sending) && styles.sendBtnDisabled]}
            onPress={sendMessage}
            disabled={!inputText.trim() || sending}
          >
            <Ionicons name="send" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, backgroundColor: COLORS.backgroundSecondary, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 10, gap: 10 },
  headerAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: FONT_SIZES.bodyMd, fontWeight: '700', color: COLORS.textPrimary },
  headerSub: { fontSize: FONT_SIZES.caption, color: COLORS.textSecondary },
  onlineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.success },
  messageList: { padding: SPACING.md, paddingBottom: 10 },
  msgRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-end' },
  msgRowUser: { flexDirection: 'row-reverse' },
  botAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  msgBubble: { maxWidth: '78%', borderRadius: 18, padding: 12 },
  userBubble: { backgroundColor: COLORS.brandPrimary, borderBottomRightRadius: 4 },
  botBubble: { backgroundColor: COLORS.backgroundSecondary, borderBottomLeftRadius: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1 },
  msgText: { fontSize: FONT_SIZES.bodySm, color: COLORS.textPrimary, lineHeight: 20 },
  userMsgText: { color: '#FFFFFF' },
  msgTime: { fontSize: 10, color: COLORS.textTertiary, marginTop: 4, textAlign: 'right' },
  userMsgTime: { color: 'rgba(255,255,255,0.6)' },
  quickPromptsWrap: { marginBottom: 16, marginTop: 8 },
  quickTitle: { fontSize: FONT_SIZES.bodySm, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 10 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickChip: { backgroundColor: COLORS.backgroundSecondary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border },
  quickChipText: { fontSize: 13, color: COLORS.brandPrimary, fontWeight: '500' },
  typingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingBottom: 6 },
  botAvatarSmall: { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  typingBubble: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, gap: 8 },
  typingText: { fontSize: 12, color: COLORS.textSecondary },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, backgroundColor: COLORS.backgroundSecondary, borderTopWidth: 1, borderTopColor: COLORS.border },
  input: { flex: 1, backgroundColor: COLORS.background, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: FONT_SIZES.bodySm, color: COLORS.textPrimary, maxHeight: 100, marginRight: 8 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { opacity: 0.5 },
});
