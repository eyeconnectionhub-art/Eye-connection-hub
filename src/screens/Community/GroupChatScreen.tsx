// src/screens/Community/GroupChatScreen.tsx

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { useCommunityStore, AssociationGroup } from '../../store/useCommunityStore';

const COLORS = {
  primary: '#0F766E',
  white: '#FFFFFF',
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  lightGreen: '#E0F2F1',
  bg: '#F1F5F9',
};

const CURRENT_USER_ID   = 'seeker_001';
const CURRENT_USER_NAME = 'You';

type Props = {
  group: AssociationGroup;
  onBack: () => void;
};

export const GroupChatScreen = ({ group, onBack }: Props) => {
  const { addMessage, joinGroup, groups } = useCommunityStore();
  const scrollRef = useRef<ScrollView>(null);
  const [messageText, setMessageText] = useState('');

  const currentGroup = groups.find((g) => g.id === group.id) ?? group;
  const isMember = currentGroup.members.includes(CURRENT_USER_ID);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [currentGroup.messages.length]);

  const handleJoin = () => {
    joinGroup(group.id, CURRENT_USER_ID);
    Alert.alert("Joined!", `You have joined ${group.name}.`);
  };

  const handleSend = () => {
    if (!messageText.trim()) return;
    if (!isMember) {
      Alert.alert("Join First", "Please join this group to send messages.");
      return;
    }
    addMessage(group.id, {
      id: Date.now().toString(),
      authorId: CURRENT_USER_ID,
      authorName: CURRENT_USER_NAME,
      text: messageText.trim(),
      timestamp: 'Just now',
    });
    setMessageText('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{group.name}</Text>
          <Text style={styles.headerSub}>
            {currentGroup.members.length} member{currentGroup.members.length !== 1 ? 's' : ''}
          </Text>
        </View>
        {!isMember && (
          <TouchableOpacity style={styles.joinBtn} onPress={handleJoin}>
            <Text style={styles.joinBtnText}>Join</Text>
          </TouchableOpacity>
        )}
        {isMember && (
          <View style={styles.memberBadge}>
            <Text style={styles.memberBadgeText}>✓ Member</Text>
          </View>
        )}
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messageList}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {currentGroup.messages.length === 0 && (
          <Text style={styles.emptyChat}>No messages yet. Start the conversation!</Text>
        )}
        {currentGroup.messages.map((msg) => {
          const isMe = msg.authorId === CURRENT_USER_ID;
          return (
            <View key={msg.id} style={[styles.messageRow, isMe && styles.messageRowMe]}>
              {!isMe && (
                <View style={styles.msgAvatar}>
                  <Text style={styles.msgAvatarText}>{msg.authorName.charAt(0)}</Text>
                </View>
              )}
              <View style={[styles.messageBubble, isMe && styles.messageBubbleMe]}>
                {!isMe && (
                  <Text style={styles.msgAuthor}>{msg.authorName}</Text>
                )}
                <Text style={[styles.msgText, isMe && styles.msgTextMe]}>{msg.text}</Text>
                <Text style={[styles.msgTime, isMe && styles.msgTimeMe]}>{msg.timestamp}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputRow}>
        {!isMember ? (
          <TouchableOpacity style={styles.joinToChat} onPress={handleJoin}>
            <Text style={styles.joinToChatText}>Join group to participate in the discussion</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TextInput
              placeholder="Type a message..."
              placeholderTextColor="#94A3B8"
              style={styles.chatInput}
              value={messageText}
              onChangeText={setMessageText}
              multiline
              returnKeyType="send"
              onSubmitEditing={handleSend}
            />
            <TouchableOpacity
              style={[styles.sendBtn, !messageText.trim() && styles.sendBtnDisabled]}
              onPress={handleSend}
              disabled={!messageText.trim()}
            >
              <Text style={styles.sendBtnText}>↑</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 50, paddingBottom: 14,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 12,
  },
  backText: { fontSize: 22, color: COLORS.primary, fontWeight: '700' },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  headerSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  joinBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20 },
  joinBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  memberBadge: { backgroundColor: COLORS.lightGreen, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 16 },
  memberBadgeText: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  messageList: { flex: 1 },
  emptyChat: { textAlign: 'center', color: '#94A3B8', fontSize: 13, marginTop: 40 },
  messageRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-end' },
  messageRowMe: { flexDirection: 'row-reverse' },
  msgAvatar: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginRight: 8,
  },
  msgAvatarText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  messageBubble: {
    backgroundColor: COLORS.white, borderRadius: 16, borderBottomLeftRadius: 4,
    padding: 12, maxWidth: '75%',
    borderWidth: 1, borderColor: COLORS.border,
  },
  messageBubbleMe: {
    backgroundColor: COLORS.primary, borderBottomLeftRadius: 16,
    borderBottomRightRadius: 4, borderWidth: 0, marginRight: 0,
  },
  msgAuthor: { fontSize: 11, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  msgText: { fontSize: 14, color: COLORS.textPrimary, lineHeight: 20 },
  msgTextMe: { color: COLORS.white },
  msgTime: { fontSize: 10, color: COLORS.textSecondary, marginTop: 4, textAlign: 'right' },
  msgTimeMe: { color: 'rgba(255,255,255,0.7)' },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', padding: 12,
    borderTopWidth: 1, borderTopColor: COLORS.border,
    backgroundColor: COLORS.white, gap: 10,
  },
  chatInput: {
    flex: 1, backgroundColor: COLORS.bg, borderRadius: 22,
    paddingHorizontal: 16, paddingVertical: 10, fontSize: 14,
    color: COLORS.textPrimary, maxHeight: 100,
    borderWidth: 1, borderColor: COLORS.border,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  sendBtnDisabled: { backgroundColor: '#B2DFDB' },
  sendBtnText: { color: COLORS.white, fontSize: 18, fontWeight: '700' },
  joinToChat: {
    flex: 1, backgroundColor: COLORS.lightGreen, borderRadius: 12,
    padding: 14, alignItems: 'center',
  },
  joinToChatText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
});