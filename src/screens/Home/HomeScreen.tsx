// src/screens/Home/HomeScreen.tsx

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Dimensions, Alert, Modal, TextInput, Share
} from 'react-native';
import { SHADOWS } from '../../constants/theme';

const { width } = Dimensions.get('window');

type Comment = {
  id: string;
  author: string;
  text: string;
  timestamp: string;
};

type Post = {
  id: string;
  text: string;
  timestamp: string;
  authorName: string;
  authorRole: string;
  tag?: string;
  image?: string;
  likes: number;
  liked: boolean;
  comments: Comment[];
  isOwn?: boolean;
};

const INITIAL_NETWORK_POSTS: Post[] = [
  {
    id: 'net1',
    text: 'Fascinating case today — 45-year-old patient presenting with sudden onset floaters and peripheral vision loss. OCT confirmed superior retinal detachment. Emergency vitrectomy perform...',
    timestamp: '2h ago',
    authorName: 'Dr. Aisha Mensah',
    authorRole: 'Retina Specialist',
    tag: 'Case',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Optical_coherence_tomography_of_normal_retina.jpg/320px-Optical_coherence_tomography_of_normal_retina.jpg',
    likes: 24,
    liked: false,
    comments: [
      { id: 'c1', author: 'Dr. Kwame', text: 'Great case! What was the final VA outcome?', timestamp: '1h ago' },
    ],
    isOwn: false,
  },
  {
    id: 'net2',
    text: 'New study shows significant correlation between myopia progression and screen time in pediatric patients. Full paper in the comments.',
    timestamp: '5h ago',
    authorName: 'Dr. Kwame Boateng',
    authorRole: 'Pediatric Optometrist',
    tag: 'Research',
    likes: 11,
    liked: false,
    comments: [],
    isOwn: false,
  },
];

const MODULES = [
  { label: 'Jobs',       icon: '💼', badge: '12 new', badgeColor: '#EF4444', screen: 'Jobs' },
  { label: 'Courses',   icon: '🎓', badge: null,      badgeColor: '',        screen: 'Learn' },
  { label: 'Events',    icon: '📅', badge: '3 soon',  badgeColor: '#F59E0B', screen: 'Learn' },
  { label: 'Community', icon: '👥', badge: null,       badgeColor: '',        screen: 'Community' },
];

type Props = { navigation?: any };

export const HomeScreen = ({ navigation }: Props) => {
  const [posts, setPosts] = useState<Post[]>(INITIAL_NETWORK_POSTS);
  const [activeDot, setActiveDot] = useState(0);

  // Create post
  const [isCreatePostVisible, setCreatePostVisible] = useState(false);
  const [postText, setPostText] = useState('');
  const [editingPostId, setEditingPostId] = useState<string | null>(null);

  // Comment modal
  const [commentModalPost, setCommentModalPost] = useState<Post | null>(null);
  const [commentText, setCommentText] = useState('');

  const navigate = (screen: string) => {
    if (navigation) navigation.navigate(screen);
    else Alert.alert(screen, `${screen} opening...`);
  };

  // ── Create / Edit Post ──
  const handleOpenCreatePost = () => {
    setEditingPostId(null);
    setPostText('');
    setCreatePostVisible(true);
  };

  const handleSubmitPost = () => {
    if (!postText.trim()) return Alert.alert("Wait", "Type something to post!");

    if (editingPostId) {
      setPosts(prev => prev.map(p =>
        p.id === editingPostId
          ? { ...p, text: postText, timestamp: 'Edited just now' }
          : p
      ));
      setEditingPostId(null);
    } else {
      const newPost: Post = {
        id: Date.now().toString(),
        text: postText,
        timestamp: 'Just now',
        authorName: 'You',
        authorRole: 'Optometrist',
        tag: 'Post',
        likes: 0,
        liked: false,
        comments: [],
        isOwn: true,
      };
      setPosts(prev => [newPost, ...prev]);
    }
    setPostText('');
    setCreatePostVisible(false);
  };

  // ── 3 Dots — Edit / Delete ──
  const handlePostOptions = (post: Post) => {
    if (!post.isOwn) {
      Alert.alert(post.authorName, "", [
        { text: "Report post", onPress: () => Alert.alert("Reported", "Thank you for your feedback.") },
        { text: "Cancel", style: "cancel" },
      ]);
      return;
    }
    Alert.alert("Post Options", "", [
      {
        text: "Edit",
        onPress: () => {
          setPostText(post.text);
          setEditingPostId(post.id);
          setCreatePostVisible(true);
        },
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          Alert.alert("Delete Post", "Are you sure?", [
            { text: "No", style: "cancel" },
            {
              text: "Yes", style: "destructive",
              onPress: () => setPosts(prev => prev.filter(p => p.id !== post.id)),
            },
          ]);
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  // ── Like Toggle ──
  const handleLike = (postId: string) => {
    setPosts(prev => prev.map(p =>
      p.id === postId
        ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
        : p
    ));
  };

  // ── Share ──
  const handleShare = async (post: Post) => {
    try {
      await Share.share({
        message: `${post.authorName} on OphthoHub:\n\n${post.text}`,
        title: 'OphthoHub Post',
      });
    } catch {
      Alert.alert("Error", "Could not share post.");
    }
  };

  // ── Comment ──
  const handleOpenComments = (post: Post) => {
    setCommentModalPost(post);
    setCommentText('');
  };

  const handleSubmitComment = () => {
    if (!commentText.trim() || !commentModalPost) return;
    const newComment: Comment = {
      id: Date.now().toString(),
      author: 'You',
      text: commentText,
      timestamp: 'Just now',
    };
    setPosts(prev => prev.map(p =>
      p.id === commentModalPost.id
        ? { ...p, comments: [...p.comments, newComment] }
        : p
    ));
    setCommentModalPost(prev =>
      prev ? { ...prev, comments: [...prev.comments, newComment] } : prev
    );
    setCommentText('');
  };

  const currentPost = posts.find(p => p.id === commentModalPost?.id) ?? commentModalPost;

  return (
    <View style={styles.outerContainer}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoIcon}>
              <Text style={{ fontSize: 16 }}>👁️</Text>
            </View>
            <Text style={styles.logoText}>OphthoHub</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => Alert.alert("Search", "Search coming soon!")}>
              <Text style={styles.iconBtnText}>🔍</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => Alert.alert("Notifications", "No new notifications")}>
              <View>
                <Text style={styles.iconBtnText}>🔔</Text>
                <View style={styles.notifDot} />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Featured Banner */}
        <View style={styles.bannerCard}>
          <View style={styles.bannerOverlay}>
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>FEATURED JOB</Text>
            </View>
            <Text style={styles.bannerTitle}>Senior Optometrist Needed</Text>
            <Text style={styles.bannerSub}>Bright Eyes Clinic • Lagos, Nigeria</Text>
            <TouchableOpacity style={styles.easyApplyBtn} onPress={() => navigate('Jobs')}>
              <Text style={styles.easyApplyText}>Easy Apply</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.dotsRow}>
            {[0, 1, 2].map(i => (
              <TouchableOpacity key={i} onPress={() => setActiveDot(i)}>
                <View style={[styles.dot, activeDot === i && styles.dotActive]} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Module Grid */}
        <View style={styles.moduleGrid}>
          {MODULES.map((mod) => (
            <TouchableOpacity key={mod.label} style={styles.moduleItem} onPress={() => navigate(mod.screen)}>
              <View style={styles.moduleIconBox}>
                <Text style={styles.moduleIcon}>{mod.icon}</Text>
                {mod.badge && (
                  <View style={[styles.moduleBadge, { backgroundColor: mod.badgeColor }]}>
                    <Text style={styles.moduleBadgeText}>{mod.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.moduleLabel}>{mod.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Feed Header */}
        <View style={styles.feedHeader}>
          <Text style={styles.feedTitle}>Latest from your network</Text>
          <TouchableOpacity onPress={() => navigate('Community')}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {/* Posts */}
        {posts.map((post) => (
          <View key={post.id} style={styles.postCard}>

            {/* Author Row */}
            <View style={styles.postAuthorRow}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitial}>{post.authorName.charAt(0)}</Text>
              </View>
              <View style={styles.authorInfo}>
                <View style={styles.authorNameRow}>
                  <Text style={styles.authorName}>{post.authorName}</Text>
                  {!post.isOwn && <Text style={styles.verifiedBadge}> ✓</Text>}
                </View>
                <Text style={styles.authorRole}>{post.authorRole} • {post.timestamp}</Text>
              </View>
              {post.tag && (
                <View style={styles.tagChip}>
                  <Text style={styles.tagText}>{post.tag}</Text>
                </View>
              )}
              <TouchableOpacity style={{ paddingLeft: 8 }} onPress={() => handlePostOptions(post)}>
                <Text style={{ color: '#94A3B8', fontSize: 18 }}>···</Text>
              </TouchableOpacity>
            </View>

            {/* Content */}
            <Text style={styles.postContent} numberOfLines={4}>{post.text}</Text>

            {/* Image */}
            {post.image && (
              <Image source={{ uri: post.image }} style={styles.postImage} resizeMode="cover" />
            )}

            {/* Like / Comment count row */}
            {(post.likes > 0 || post.comments.length > 0) && (
              <View style={styles.countRow}>
                {post.likes > 0 && (
                  <Text style={styles.countText}>👍 {post.likes}</Text>
                )}
                {post.comments.length > 0 && (
                  <TouchableOpacity onPress={() => handleOpenComments(post)}>
                    <Text style={styles.countText}>{post.comments.length} comment{post.comments.length > 1 ? 's' : ''}</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.postActions}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => handleLike(post.id)}
              >
                <Text style={[styles.actionIcon, post.liked && { color: '#0F766E' }]}>
                  {post.liked ? '👍' : '👍'}
                </Text>
                <Text style={[styles.actionText, post.liked && styles.actionActive]}>
                  {post.liked ? 'Liked' : 'Like'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionBtn} onPress={() => handleOpenComments(post)}>
                <Text style={styles.actionIcon}>💬</Text>
                <Text style={styles.actionText}>Comment</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionBtn} onPress={() => handleShare(post)}>
                <Text style={styles.actionIcon}>↗️</Text>
                <Text style={styles.actionText}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handleOpenCreatePost}>
        <Text style={styles.fabIcon}>+</Text>
        <Text style={styles.fabText}>Create Post</Text>
      </TouchableOpacity>

      {/* ── Create / Edit Post Modal ── */}
      <Modal visible={isCreatePostVisible} animationType="slide">
        <View style={styles.fullModal}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => { setCreatePostVisible(false); setEditingPostId(null); setPostText(''); }}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{editingPostId ? 'Edit Post' : 'New Post'}</Text>
            <TouchableOpacity onPress={handleSubmitPost}>
              <Text style={styles.modalPost}>{editingPostId ? 'Update' : 'Post'}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalAuthorRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitial}>Y</Text>
            </View>
            <View>
              <Text style={styles.authorName}>You</Text>
              <Text style={styles.authorRole}>Optometrist</Text>
            </View>
          </View>
          <TextInput
            placeholder="Share a case, thought, or update..."
            placeholderTextColor="#94A3B8"
            multiline
            autoFocus
            style={styles.postInput}
            value={postText}
            onChangeText={setPostText}
          />
        </View>
      </Modal>

      {/* ── Comment Modal ── */}
      <Modal visible={!!commentModalPost} animationType="slide">
        <View style={styles.fullModal}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => { setCommentModalPost(null); setCommentText(''); }}>
              <Text style={styles.modalCancel}>Close</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Comments</Text>
            <View style={{ width: 60 }} />
          </View>

          <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
            {/* Original Post */}
            {currentPost && (
              <View style={styles.originalPost}>
                <View style={styles.postAuthorRow}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarInitial}>{currentPost.authorName.charAt(0)}</Text>
                  </View>
                  <View style={styles.authorInfo}>
                    <Text style={styles.authorName}>{currentPost.authorName}</Text>
                    <Text style={styles.authorRole}>{currentPost.authorRole}</Text>
                  </View>
                </View>
                <Text style={styles.postContent}>{currentPost.text}</Text>
              </View>
            )}

            {/* Comments List */}
            <View style={{ padding: 16 }}>
              {(currentPost?.comments ?? []).length === 0 && (
                <Text style={styles.emptyComments}>No comments yet. Be the first!</Text>
              )}
              {(currentPost?.comments ?? []).map((c) => (
                <View key={c.id} style={styles.commentCard}>
                  <View style={styles.commentAvatarCircle}>
                    <Text style={styles.commentAvatarText}>{c.author.charAt(0)}</Text>
                  </View>
                  <View style={styles.commentContent}>
                    <View style={styles.commentHeader}>
                      <Text style={styles.commentAuthor}>{c.author}</Text>
                      <Text style={styles.commentTime}>{c.timestamp}</Text>
                    </View>
                    <Text style={styles.commentText}>{c.text}</Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Comment Input */}
          <View style={styles.commentInputRow}>
            <View style={styles.avatarCircleSmall}>
              <Text style={styles.avatarInitialSmall}>Y</Text>
            </View>
            <TextInput
              placeholder="Write a comment..."
              placeholderTextColor="#94A3B8"
              style={styles.commentInput}
              value={commentText}
              onChangeText={setCommentText}
              multiline
            />
            <TouchableOpacity
              style={[styles.sendBtn, !commentText.trim() && styles.sendBtnDisabled]}
              onPress={handleSubmitComment}
              disabled={!commentText.trim()}
            >
              <Text style={styles.sendBtnText}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: { flex: 1, backgroundColor: '#F1F5F9' },
  container: { flex: 1 },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 50, paddingBottom: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  logoIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#0F766E', justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  logoText: { fontSize: 20, fontWeight: '800', color: '#0F766E' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  iconBtnText: { fontSize: 16 },
  notifDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444', position: 'absolute', top: -2, right: -2 },

  bannerCard: { margin: 16, borderRadius: 16, overflow: 'hidden', height: 160, backgroundColor: '#0F766E', ...SHADOWS.card },
  bannerOverlay: { flex: 1, padding: 16, justifyContent: 'center' },
  featuredBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, marginBottom: 8 },
  featuredBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  bannerTitle: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 4 },
  bannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 12 },
  easyApplyBtn: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: '#fff', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  easyApplyText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', paddingBottom: 10, gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { backgroundColor: '#fff', width: 18 },

  moduleGrid: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 16, paddingVertical: 16, marginBottom: 8, ...SHADOWS.card },
  moduleItem: { alignItems: 'center', width: (width - 64) / 4 },
  moduleIconBox: { width: 52, height: 52, borderRadius: 14, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  moduleIcon: { fontSize: 22 },
  moduleBadge: { position: 'absolute', top: -4, right: -8, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 8 },
  moduleBadgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  moduleLabel: { fontSize: 11, color: '#475569', fontWeight: '600', textAlign: 'center' },

  feedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  feedTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B' },
  seeAll: { fontSize: 13, color: '#0F766E', fontWeight: '600' },

  postCard: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 8, borderRadius: 16, padding: 16, ...SHADOWS.card },
  postAuthorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatarCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#0F766E', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarInitial: { color: '#fff', fontWeight: '700', fontSize: 16 },
  authorInfo: { flex: 1 },
  authorNameRow: { flexDirection: 'row', alignItems: 'center' },
  authorName: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
  verifiedBadge: { color: '#0F766E', fontSize: 13, fontWeight: '700' },
  authorRole: { fontSize: 11, color: '#94A3B8', marginTop: 1 },
  tagChip: { backgroundColor: '#E0F2F1', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginRight: 6 },
  tagText: { color: '#0F766E', fontSize: 11, fontWeight: '700' },
  postContent: { fontSize: 13, color: '#334155', lineHeight: 20, marginBottom: 10 },
  postImage: { width: '100%', height: 180, borderRadius: 12, marginBottom: 10 },

  countRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#F1F5F9', marginBottom: 4 },
  countText: { fontSize: 12, color: '#64748B' },

  postActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 10, gap: 4 },
  actionBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 },
  actionIcon: { fontSize: 14 },
  actionText: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  actionActive: { color: '#0F766E', fontWeight: '700' },

  fab: { position: 'absolute', bottom: 90, right: 16, backgroundColor: '#0F766E', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 28, ...SHADOWS.card },
  fabIcon: { color: '#fff', fontSize: 20, fontWeight: '700', marginRight: 6 },
  fabText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  fullModal: { flex: 1, backgroundColor: '#fff', paddingTop: 50 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  modalCancel: { fontSize: 14, color: '#64748B' },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  modalPost: { fontSize: 14, fontWeight: '700', color: '#fff', backgroundColor: '#0F766E', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  modalAuthorRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  postInput: { flex: 1, padding: 16, fontSize: 15, color: '#1E293B', textAlignVertical: 'top' },

  originalPost: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', backgroundColor: '#F8FAFC' },
  emptyComments: { textAlign: 'center', color: '#94A3B8', fontSize: 13, marginTop: 20 },
  commentCard: { flexDirection: 'row', marginBottom: 16 },
  commentAvatarCircle: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#0F766E', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  commentAvatarText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  commentContent: { flex: 1, backgroundColor: '#F1F5F9', borderRadius: 12, padding: 10 },
  commentHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  commentAuthor: { fontSize: 12, fontWeight: '700', color: '#1E293B' },
  commentTime: { fontSize: 11, color: '#94A3B8' },
  commentText: { fontSize: 13, color: '#334155', lineHeight: 18 },

  commentInputRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderTopWidth: 1, borderTopColor: '#E2E8F0', gap: 8, backgroundColor: '#fff' },
  avatarCircleSmall: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#0F766E', justifyContent: 'center', alignItems: 'center' },
  avatarInitialSmall: { color: '#fff', fontWeight: '700', fontSize: 13 },
  commentInput: { flex: 1, backgroundColor: '#F1F5F9', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14, color: '#1E293B', maxHeight: 80 },
  sendBtn: { backgroundColor: '#0F766E', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  sendBtnDisabled: { backgroundColor: '#B2DFDB' },
  sendBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});