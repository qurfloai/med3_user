import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { COLORS, SPACING } from '../constants/theme';

export default function VideoConsultationScreen() {
  const router = useRouter();
  const { doctorName, specialty } = useLocalSearchParams<{ doctorName: string; specialty: string }>();
  const [callState, setCallState] = useState<'waiting' | 'connecting' | 'connected' | 'ended'>('waiting');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  const startCall = () => {
    setCallState('connecting');
    setTimeout(() => setCallState('connected'), 2500);
  };

  const endCall = () => {
    setCallState('ended');
  };

  return (
    <SafeAreaView style={styles.container}>
      {callState === 'waiting' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.waitingContent}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={styles.doctorSection}>
            <View style={styles.doctorAvatar}>
              <Ionicons name="person" size={40} color={COLORS.brandPrimary} />
            </View>
            <Text style={styles.doctorName}>{doctorName || 'Doctor'}</Text>
            <Text style={styles.doctorSpec}>{specialty || 'Specialist'}</Text>
          </View>
          <View style={styles.infoCards}>
            <View style={styles.infoCard}>
              <Ionicons name="shield-checkmark" size={20} color="#10B981" />
              <Text style={styles.infoText}>End-to-end encrypted</Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons name="time" size={20} color="#F59E0B" />
              <Text style={styles.infoText}>15-30 min consultation</Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons name="document-text" size={20} color={COLORS.brandPrimary} />
              <Text style={styles.infoText}>Digital prescription after call</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.startCallBtn} onPress={startCall}>
            <Ionicons name="videocam" size={24} color="#FFFFFF" />
            <Text style={styles.startCallText}>Start Video Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.audioBtn} onPress={startCall}>
            <Ionicons name="call" size={20} color={COLORS.brandPrimary} />
            <Text style={styles.audioText}>Audio Call Only</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {callState === 'connecting' && (
        <View style={styles.connectingView}>
          <View style={styles.connectingPulse}>
            <View style={styles.connectingAvatar}>
              <Ionicons name="person" size={36} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.connectingText}>Connecting to {doctorName || 'Doctor'}...</Text>
          <Text style={styles.connectingHint}>Please wait while we connect you</Text>
          <TouchableOpacity style={styles.cancelCallBtn} onPress={() => setCallState('waiting')}>
            <Ionicons name="close-circle" size={20} color="#FFFFFF" />
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {callState === 'connected' && (
        <View style={styles.callView}>
          {/* Simulated video */}
          <View style={styles.remoteVideo}>
            <View style={styles.remoteAvatar}>
              <Ionicons name="person" size={48} color={COLORS.brandPrimary} />
            </View>
            <Text style={styles.remoteName}>{doctorName || 'Doctor'}</Text>
            <View style={styles.callTimer}>
              <View style={styles.liveDot} />
              <Text style={styles.timerText}>Connected</Text>
            </View>
          </View>
          {/* Self video */}
          <View style={styles.selfVideo}>
            <Ionicons name="person" size={24} color="#FFFFFF" />
            <Text style={styles.selfLabel}>You</Text>
          </View>
          {/* Controls */}
          <View style={styles.controlBar}>
            <TouchableOpacity style={[styles.controlBtn, isMuted && styles.controlBtnActive]} onPress={() => setIsMuted(!isMuted)}>
              <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={22} color={isMuted ? '#FFFFFF' : COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.controlBtn, isVideoOff && styles.controlBtnActive]} onPress={() => setIsVideoOff(!isVideoOff)}>
              <Ionicons name={isVideoOff ? 'videocam-off' : 'videocam'} size={22} color={isVideoOff ? '#FFFFFF' : COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.endCallBtn} onPress={endCall}>
              <Ionicons name="call" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlBtn}>
              <Ionicons name="chatbubble" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlBtn}>
              <Ionicons name="ellipsis-horizontal" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {callState === 'ended' && (
        <View style={styles.endedView}>
          <View style={styles.endedIcon}>
            <Ionicons name="checkmark-circle" size={64} color="#10B981" />
          </View>
          <Text style={styles.endedTitle}>Call Ended</Text>
          <Text style={styles.endedSub}>Your consultation with {doctorName || 'Doctor'} has ended</Text>
          <View style={styles.endedActions}>
            <TouchableOpacity style={styles.endedBtn} onPress={() => router.back()}>
              <Text style={styles.endedBtnText}>Go Back</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.endedBtnOutline} onPress={() => router.push('/(tabs)/chats')}>
              <Text style={styles.endedBtnOutlineText}>View Chat</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.backgroundSecondary, alignItems: 'center', justifyContent: 'center', marginHorizontal: SPACING.md },
  waitingContent: { paddingBottom: 30 },
  doctorSection: { alignItems: 'center', marginTop: 30, marginBottom: 30 },
  doctorAvatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  doctorName: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  doctorSpec: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  infoCards: { paddingHorizontal: SPACING.md, gap: 10, marginBottom: 30 },
  infoCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 14, padding: 14, gap: 12 },
  infoText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  startCallBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.brandPrimary, borderRadius: 16, height: 56, marginHorizontal: SPACING.md, gap: 10, marginBottom: 12 },
  startCallText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  audioBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.backgroundSecondary, borderRadius: 16, height: 50, marginHorizontal: SPACING.md, gap: 8 },
  audioText: { fontSize: 14, fontWeight: '600', color: COLORS.brandPrimary },
  connectingView: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  connectingPulse: { width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.brandPrimary + '20', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  connectingAvatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.brandPrimary, alignItems: 'center', justifyContent: 'center' },
  connectingText: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  connectingHint: { fontSize: 13, color: COLORS.textSecondary, marginTop: 6 },
  cancelCallBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.error, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24, gap: 8, marginTop: 30 },
  cancelText: { color: '#FFFFFF', fontWeight: '700' },
  callView: { flex: 1, backgroundColor: '#1F2937' },
  remoteVideo: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  remoteAvatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  remoteName: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  callTimer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981' },
  timerText: { fontSize: 13, color: '#9CA3AF' },
  selfVideo: { position: 'absolute', top: 50, right: 16, width: 100, height: 130, borderRadius: 16, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#4B5563' },
  selfLabel: { fontSize: 11, color: '#9CA3AF', marginTop: 4 },
  controlBar: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 20, gap: 12, backgroundColor: '#111827' },
  controlBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  controlBtnActive: { backgroundColor: COLORS.error },
  endCallBtn: { width: 58, height: 58, borderRadius: 29, backgroundColor: COLORS.error, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '135deg' }] },
  endedView: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  endedIcon: { marginBottom: 16 },
  endedTitle: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  endedSub: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 8 },
  endedActions: { flexDirection: 'row', gap: 12, marginTop: 30 },
  endedBtn: { backgroundColor: COLORS.brandPrimary, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16 },
  endedBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  endedBtnOutline: { backgroundColor: COLORS.backgroundSecondary, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border },
  endedBtnOutlineText: { color: COLORS.brandPrimary, fontWeight: '700', fontSize: 15 },
});
