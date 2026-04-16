// src/screens/Chat/PrivateChatScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, FlatList, 
  KeyboardAvoidingView, Platform, StyleSheet, SafeAreaView, Alert 
} from 'react-native';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, updateDoc, doc, arrayUnion } from 'firebase/firestore';
import { auth, db } from '../../services/firebase/firebaseConfig';
import { COLORS } from '../../constants/theme';

interface PrivateChatProps {
  jobId: string;
  onBack: () => void;
  chatTitle: string;       
  chatSubTitle?: string;   
}

export const PrivateChatScreen = ({ jobId, onBack, chatTitle, chatSubTitle }: PrivateChatProps) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  
  // Edit State
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  
  const flatListRef = useRef<FlatList>(null);
  const currentUser = auth.currentUser;

  useEffect(() => {
    const chatRef = collection(db, 'job_chats', jobId, 'messages');
    const q = query(chatRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedMessages: any[] = [];
      
      snapshot.docs.forEach(document => {
        const data = document.data();
        loadedMessages.push({ id: document.id, ...data });

        // ✨ Mark as Read Logic (Blue Tick / Eye symbol)
        if (data.senderId !== currentUser?.uid && !data.isRead) {
          updateDoc(doc(db, 'job_chats', jobId, 'messages', document.id), { isRead: true });
        }
      });

      setMessages(loadedMessages);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 200);
    });

    return () => unsubscribe();
  }, [jobId]);

  const sendMessage = async () => {
    if (inputText.trim() === '' || !currentUser) return;

    const chatRef = collection(db, 'job_chats', jobId, 'messages');
    
    try {
      if (editingMsgId) {
        // ✨ Edit Message Logic
        await updateDoc(doc(db, 'job_chats', jobId, 'messages', editingMsgId), {
          text: inputText,
          isEdited: true,
        });
        setEditingMsgId(null);
      } else {
        // ✨ New Message Logic
        await addDoc(chatRef, {
          text: inputText,
          senderId: currentUser.uid,
          senderEmail: currentUser.email,
          createdAt: serverTimestamp(),
          isRead: false,
          isDeletedForEveryone: false,
          deletedFor: [], // Array to store user IDs who deleted it for themselves
        });
      }
      setInputText(''); 
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleLongPress = (item: any) => {
    if (item.senderId !== currentUser?.uid) return; // Only my messages can be edited/deleted
    if (item.isDeletedForEveryone) return; 

    const msgDate = item.createdAt?.toDate ? item.createdAt.toDate() : new Date(item.createdAt);
    const diffHrs = msgDate ? (new Date().getTime() - msgDate.getTime()) / (1000 * 60 * 60) : 0;

    const options = [];
    
    // Edit condition: Within 24 hours
    if (diffHrs <= 24) {
      options.push({ 
        text: '✏️ Edit Message', 
        onPress: () => {
          setEditingMsgId(item.id);
          setInputText(item.text);
        }
      });
    }

    // Delete for Everyone condition: Within 6 hours
    if (diffHrs <= 6) {
      options.push({ 
        text: '🗑️ Delete for Everyone', 
        style: 'destructive',
        onPress: () => updateDoc(doc(db, 'job_chats', jobId, 'messages', item.id), { isDeletedForEveryone: true }) 
      });
    }

    // Delete for Me: Anytime
    options.push({ 
      text: '🗑️ Delete for Me', 
      style: 'destructive',
      onPress: () => updateDoc(doc(db, 'job_chats', jobId, 'messages', item.id), { deletedFor: arrayUnion(currentUser?.uid) }) 
    });

    options.push({ text: 'Cancel', style: 'cancel' });

    Alert.alert('Message Options', 'Choose an action', options as any);
  };

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = ({ item }: { item: any }) => {
    // Hide if deleted for me
    if (item.deletedFor?.includes(currentUser?.uid)) return null;

    const isMe = item.senderId === currentUser?.uid;
    const timeString = formatTime(item.createdAt);

    return (
      <TouchableOpacity 
        style={[styles.messageWrapper, isMe ? styles.myMessageWrapper : styles.theirMessageWrapper]}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={0.8}
      >
        {!isMe && <Text style={styles.senderLabel}>{chatTitle}</Text>}
        
        <View style={[styles.messageBubble, isMe ? styles.myBubble : styles.theirBubble]}>
          {item.isDeletedForEveryone ? (
            <Text style={[styles.messageText, { color: isMe ? '#D1D5DB' : '#94A3B8', fontStyle: 'italic' }]}>
              🚫 This message was deleted
            </Text>
          ) : (
            <Text style={[styles.messageText, isMe ? { color: '#fff' } : { color: COLORS.textPrimary }]}>
              {item.text}
            </Text>
          )}

          <View style={styles.metaDataRow}>
            {item.isEdited && !item.isDeletedForEveryone && (
              <Text style={[styles.metaDataText, isMe ? { color: '#D1D5DB' } : { color: '#94A3B8' }]}>Edited · </Text>
            )}
            <Text style={[styles.metaDataText, isMe ? { color: '#D1D5DB' } : { color: '#94A3B8' }]}>{timeString}</Text>
            
            {/* Read Receipt (Only for my messages) */}
            {isMe && !item.isDeletedForEveryone && (
              <Text style={styles.readReceiptIcon}>
                {item.isRead ? '👁️' : '✓'} {/* Use '✓✓' if you prefer WhatsApp style */}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={styles.headerTitle}>{chatTitle}</Text>
            <Text style={styles.headerSub}>{chatSubTitle || 'Collaboration Discussion'}</Text>
          </View>
          {/* ✨ Online Status Indicator (UI Ready) ✨ */}
          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Online</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView 
        style={styles.chatArea} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 25}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.emptyText}>Start the discussion for this collaboration...</Text>}
        />
        
        {editingMsgId && (
          <View style={styles.editingBanner}>
            <Text style={styles.editingBannerText}>✏️ Editing Message...</Text>
            <TouchableOpacity onPress={() => { setEditingMsgId(null); setInputText(''); }}>
              <Text style={styles.cancelEditText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={COLORS.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendBtn, inputText.trim() === '' && { opacity: 0.5 }]} 
            onPress={sendMessage}
            disabled={inputText.trim() === ''}
          >
            <Text style={styles.sendText}>{editingMsgId ? 'Update' : 'Send'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5' }, // WhatsApp Web background color
  header: { 
    flexDirection: 'row', alignItems: 'center', padding: 16, paddingTop: Platform.OS === 'ios' ? 10 : 40,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', gap: 15
  },
  backBtn: { padding: 8, backgroundColor: '#F1F5F9', borderRadius: 8 },
  backText: { color: '#0F766E', fontWeight: '700' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
  headerSub: { fontSize: 12, color: '#64748B' },
  onlineBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E', marginRight: 4 },
  onlineText: { fontSize: 10, color: '#166534', fontWeight: '700' },
  chatArea: { flex: 1 },
  messageWrapper: { marginBottom: 12, maxWidth: '80%' },
  myMessageWrapper: { alignSelf: 'flex-end' },
  theirMessageWrapper: { alignSelf: 'flex-start' },
  senderLabel: { fontSize: 10, color: '#64748B', marginBottom: 2, marginLeft: 4 },
  messageBubble: { padding: 10, borderRadius: 16, minWidth: 100 },
  myBubble: { backgroundColor: '#0F766E', borderBottomRightRadius: 4 },
  theirBubble: { backgroundColor: '#FFFFFF', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#E2E8F0' },
  messageText: { fontSize: 15, lineHeight: 22 },
  metaDataRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: 4, gap: 4 },
  metaDataText: { fontSize: 10 },
  readReceiptIcon: { fontSize: 10, marginLeft: 2 },
  editingBanner: { flexDirection: 'row', justifyContent: 'space-between', padding: 10, backgroundColor: '#FEF3C7', borderTopWidth: 1, borderColor: '#FDE68A' },
  editingBannerText: { fontSize: 12, color: '#92400E', fontWeight: '600' },
  cancelEditText: { fontSize: 12, color: '#DC2626', fontWeight: '700' },
  inputContainer: { 
    flexDirection: 'row', padding: 12, backgroundColor: '#fff', 
    borderTopWidth: 1, borderTopColor: '#E2E8F0', alignItems: 'center', gap: 10 
  },
  input: { 
    flex: 1, backgroundColor: '#F8FAFC', paddingHorizontal: 16, paddingVertical: 12, 
    borderRadius: 24, fontSize: 15, maxHeight: 100, color: '#1E293B' 
  },
  sendBtn: { backgroundColor: '#0F766E', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24 },
  sendText: { color: '#fff', fontWeight: '800' },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 40, fontSize: 14 }
});