// src/screens/Jobs/JobsScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, Animated, ActivityIndicator,
  Modal, Image
} from 'react-native';
import {
  collection, query, where, onSnapshot,
  doc, updateDoc, serverTimestamp, addDoc, getDocs, orderBy
} from 'firebase/firestore';
import { auth, db } from '../../services/firebase/firebaseConfig';
import { JobPost, useJobStore } from '../../store/useJobStore'; 
import { useUserStore } from '../../store/useUserStore';
import { PostJobScreen } from './PostJobScreen';

// ✨ Native File Viewing Imports
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

// Chat Screen Import
import { PrivateChatScreen } from '../Chat/PrivateChatScreen';

const COLORS = {
  primary: '#0F766E',
  white: '#FFFFFF',
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  lightGreen: '#E0F2F1',
  bg: '#F8FAFC',
  danger: '#EF4444',
  amber: '#F59E0B',
};

const CATEGORIES = ['All', 'Full-time', 'Part-time', 'Contract', 'Locum'];

// ─── Plan Data ────────────────────────────────────────────────────────────────
const PLANS = {
  basic: {
    name: 'Basic Plan', icon: '📋', color: '#0F766E', badge: 'ACTIVE',
    tagline: 'Open-source job posting',
    features: [
      { icon: '📨', text: 'All applications forwarded directly to you' },
      { icon: '🔓', text: 'No filtration - High volume, raw candidate data' },
      { icon: '👤', text: 'Interview process is your responsibility' },
      { icon: '🌍', text: 'Job visible to all optometrists on the platform' },
      { icon: '✅', text: 'Admin verified listing for credibility' },
    ],
    cta: 'Currently Active', ctaEnabled: false,
  },
  premium: {
    name: 'Premium Plan', icon: '⭐', color: '#7C3AED', badge: 'COMING SOON',
    tagline: 'Filtered recruitment',
    features: [
      { icon: '🔍', text: 'Smart filter - App screens candidates by your criteria' },
      { icon: '📋', text: 'Curated shortlist of relevant candidates only' },
      { icon: '🎯', text: 'Filters based on experience, skills & location' },
      { icon: '👤', text: 'Interview process is your responsibility' },
      { icon: '📊', text: 'Detailed candidate analytics dashboard' },
    ],
    cta: 'Coming Soon - Contact Us', ctaEnabled: true,
  },
  collaborate: {
    name: 'Collaborate Plan', icon: '🤝', color: '#B45309', badge: 'COMING SOON',
    tagline: 'End-to-End HR Solution',
    features: [
      { icon: '🏆', text: '100% managed by our professional team' },
      { icon: '📝', text: 'Automated MCQ tests & skill assessments in-app' },
      { icon: '🎥', text: 'Online interview scheduling & management' },
      { icon: '✅', text: 'Final selected candidates ready for onboarding' },
      { icon: '🔄', text: 'Full recruitment lifecycle handled end-to-end' },
    ],
    cta: 'Coming Soon - Contact Us', ctaEnabled: true,
  },
};

// ─── Shaking Bell ─────────────────────────────────────────────────────────────
const ShakingBell = ({ count }: { count: number }) => {
  const shake = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (count === 0) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(shake, { toValue: 1,  duration: 80, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 80, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 1,  duration: 80, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0,  duration: 80, useNativeDriver: true }),
        Animated.delay(2500),
      ]),
      { iterations: -1 }
    );
    anim.start();
    return () => anim.stop();
  }, [count]);
  const rotate = shake.interpolate({ inputRange: [-1, 1], outputRange: ['-15deg', '15deg'] });
  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Text style={{ fontSize: 22 }}>🔔</Text>
      {count > 0 && (
        <View style={bellStyles.badge}>
          <Text style={bellStyles.badgeText}>{count}</Text>
        </View>
      )}
    </Animated.View>
  );
};
const bellStyles = StyleSheet.create({
  badge: {
    position: 'absolute', top: -4, right: -6,
    backgroundColor: COLORS.danger, borderRadius: 8,
    minWidth: 16, height: 16, justifyContent: 'center',
    alignItems: 'center', paddingHorizontal: 3,
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
});

// ─── Applicant Card (Employer view) ──────────────────────────────────────────
const ApplicantCard = ({ applicant }: { applicant: any }) => {
  const getAvail = (av: string) => {
    if (av === 'Immediate') return { text: '🟢 Immediate', bg: '#D1FAE5', color: '#065F46' };
    if (av === 'Not Looking') return { text: '🔴 Not Looking', bg: '#FEE2E2', color: '#991B1B' };
    if (av) return { text: `🟡 ${av}`, bg: '#FEF3C7', color: '#92400E' }; 
    return { text: '⚪ Not Set', bg: '#F1F5F9', color: '#64748B' };
  };
  const availState = getAvail(applicant.availability);

  const openDocument = async (uri: string) => {
    if (!uri) return;
    try {
      if (uri.startsWith('http')) {
        const cacheDir = (FileSystem as any).cacheDirectory || (FileSystem as any).documentDirectory;
        const fileUri = cacheDir + 'temp_doc.pdf';
        const { uri: localUri } = await FileSystem.downloadAsync(uri, fileUri);
        await Sharing.shareAsync(localUri);
      } else {
        await Sharing.shareAsync(uri);
      }
    } catch (error) {
      Alert.alert("Error", "Could not open document viewer.");
    }
  };

  return (
    <View style={appStyles.card}>
      <View style={appStyles.header}>
        <View style={appStyles.avatar}>
          {(applicant.profileImage) ? (
            <Image 
              source={{ uri: applicant.profileImage }} 
              style={{ width: '100%', height: '100%', borderRadius: 22 }} 
            />
          ) : (
            <Text style={appStyles.avatarText}>
              {applicant.name?.charAt(0)?.toUpperCase() ?? '?'}
            </Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={appStyles.name}>{applicant.name || 'Unknown Candidate'}</Text>
          <Text style={appStyles.role}>{applicant.currentRole || 'Optometrist'}</Text>
        </View>
        <View style={[appStyles.statusBadge, { backgroundColor: availState.bg }]}>
          <Text style={[appStyles.statusText, { color: availState.color }]}>
            {availState.text}
          </Text>
        </View>
      </View>

      <View style={appStyles.section}>
        <Text style={appStyles.sectionTitle}>📋 Contact Details</Text>
        {applicant.email ? <Text style={appStyles.detail}>📧 {applicant.email}</Text> : null}
        {applicant.phone ? <Text style={appStyles.detail}>📞 {applicant.phone}</Text> : null}
        {applicant.location ? <Text style={appStyles.detail}>📍 {applicant.location}</Text> : null}
      </View>

      <View style={appStyles.section}>
        <Text style={appStyles.sectionTitle}>💼 Professional Details</Text>
        <Text style={appStyles.detail}>🏆 Experience: {applicant.yearsOfExperience || 'Not provided'}</Text>
        {applicant.expectedSalary ? <Text style={appStyles.detail}>💰 Expected: {applicant.expectedSalary}</Text> : null}
        {applicant.linkedinUrl ? <Text style={appStyles.detail}>🔗 LinkedIn: {applicant.linkedinUrl}</Text> : null}
      </View>

      {applicant.skills?.length > 0 && (
        <View style={appStyles.section}>
          <Text style={appStyles.sectionTitle}>🎓 Skills</Text>
          <View style={appStyles.skillsRow}>
            {applicant.skills.map((s: string) => (
              <View key={s} style={appStyles.skillChip}><Text style={appStyles.skillText}>{s}</Text></View>
            ))}
          </View>
        </View>
      )}

      {applicant.languages?.length > 0 && (
        <View style={appStyles.section}>
          <Text style={appStyles.sectionTitle}>🌐 Languages</Text>
          <Text style={appStyles.detail}>{applicant.languages.join(', ')}</Text>
        </View>
      )}

      {(applicant.resumeUrl || applicant.coverLetter || applicant.certificates?.length > 0) && (
        <View style={appStyles.section}>
          <Text style={appStyles.sectionTitle}>📄 Documents</Text>
          
          {applicant.resumeUrl ? (
            <TouchableOpacity 
              style={appStyles.docBtn} 
              onPress={() => openDocument(applicant.resumeUrl)}
            >
              <Text style={appStyles.docBtnText}>📎 View Resume</Text>
            </TouchableOpacity>
          ) : null}

          {applicant.certificates?.length > 0 ? (
            <View style={{ gap: 6, marginTop: 4 }}>
              {applicant.certificates.map((cert: any, index: number) => (
                <TouchableOpacity 
                  key={index} 
                  style={[appStyles.docBtn, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}
                  onPress={() => openDocument(cert.uri || cert)}
                >
                  <Text style={[appStyles.docBtnText, { color: '#166534' }]}>📜 View Doc {index + 1}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          {applicant.coverLetter ? <Text style={appStyles.coverLetter} numberOfLines={3}>"{applicant.coverLetter}"</Text> : null}
        </View>
      )}

      <Text style={appStyles.appliedAt}>
        Applied: {applicant.appliedAt
          ? (typeof applicant.appliedAt.toDate === 'function'
            ? applicant.appliedAt.toDate().toLocaleDateString()
            : new Date(applicant.appliedAt).toLocaleDateString())
          : 'Just now'}
      </Text>
    </View>
  );
};

const appStyles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white, borderRadius: 16, padding: 16,
    marginBottom: 14, borderWidth: 1, borderColor: COLORS.border, elevation: 2,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.lightGreen, justifyContent: 'center', alignItems: 'center',
    overflow: 'hidden'
  },
  avatarText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  name: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  role: { fontSize: 12, color: COLORS.textSecondary },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '600' },
  section: { marginBottom: 10 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 4 },
  detail: { fontSize: 13, color: COLORS.textPrimary, marginBottom: 2 },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  skillChip: {
    backgroundColor: COLORS.lightGreen, paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 12,
  },
  skillText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
  docBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#EFF6FF',
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8,
    marginBottom: 6, borderWidth: 1, borderColor: '#BFDBFE', alignSelf: 'flex-start'
  },
  docBtnText: { color: '#1D4ED8', fontSize: 12, fontWeight: '700' },
  coverLetter: {
    fontSize: 12, color: COLORS.textSecondary,
    fontStyle: 'italic', lineHeight: 18, marginTop: 4
  },
  appliedAt: { fontSize: 11, color: '#94A3B8', marginTop: 8 },
});

// ─── Main Component ───────────────────────────────────────────────────────────
export const JobsScreen = () => {
  const [jobs, setJobs]                   = useState<JobPost[]>([]);
  const [isLoading, setIsLoading]                 = useState(true);
  const [isEmployerMode, setIsEmployerMode]       = useState(false);
  const [showPostJob, setShowPostJob]             = useState(false);
  const [editingJob, setEditingJob]               = useState<JobPost | null>(null);
  const [activeCategory, setActiveCategory]       = useState(0);
  const [search, setSearch]                       = useState('');
  const [planModal, setPlanModal]                 = useState<'basic' | 'premium' | 'collaborate' | null>(null);

  const { appliedJobIds, notifications, unreadCount, applyJob, clearUnread } = useJobStore();
  const [notifModalVisible, setNotifModalVisible] = useState(false);

  const [applyModalJob, setApplyModalJob]         = useState<JobPost | null>(null);
  const [coverLetter, setCoverLetter]             = useState('');
  const [isSubmitting, setIsSubmitting]           = useState(false);

  const [viewApplicantsJob, setViewApplicantsJob] = useState<JobPost | null>(null);
  const [applicants, setApplicants]               = useState<any[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  const [activeChatJob, setActiveChatJob]         = useState<JobPost | null>(null);

  useEffect(() => {
    // Only approved jobs are fetched here for the normal feed
    const q = query(collection(db, 'jobs'), where('status', '==', 'approved'));
    const unsub = onSnapshot(q, (snap) => {
      setJobs(snap.docs.map(d => ({ id: d.id, firestoreId: d.id, ...d.data() } as JobPost)));
      setIsLoading(false);
    });
    return () => unsub();
  }, []);

  const fetchApplicants = async (job: JobPost) => {
    setViewApplicantsJob(job);
    setLoadingApplicants(true);
    try {
      const q = query(
        collection(db, 'applications'),
        where('jobId', '==', job.firestoreId ?? job.id),
        orderBy('appliedAt', 'desc')
      );
      const snap = await getDocs(q);
      setApplicants(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const submitApplication = async () => {
    if (!applyModalJob) return;
    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Not logged in', 'Please log in to apply.');
        setIsSubmitting(false);
        return;
      }

      const { profile } = useUserStore.getState();

      const extractedImage = profile.profileImageUri || '';
      const extractedResume = profile.resumeUri || '';
      const extractedCerts = profile.resumeList || [];

      await addDoc(collection(db, 'applications'), {
        jobId:             applyModalJob.firestoreId ?? applyModalJob.id,
        jobRole:           applyModalJob.role,
        employerId:        (applyModalJob as any).employerId ?? '',
        applicantId:       user.uid,
        email:             profile.contactEmail || user.email || '',
        name:              profile.name || user.email || 'Unknown',
        profileImage:      extractedImage, 
        phone:             profile.contactPhone || '',
        location:          profile.city || '',
        currentRole:       profile.role || '',
        yearsOfExperience: profile.yearsOfExperience || '',
        expectedSalary:    profile.expectedSalary || '',
        linkedinUrl:       profile.linkedinUrl || '',
        portfolioUrl:      profile.portfolioUrl || '',
        skills:            profile.skills || [],
        languages:         profile.languages || [],
        availability:      profile.availability || 'Not Set',
        resumeUrl:         extractedResume,
        certificates:      extractedCerts,
        coverLetter:       coverLetter.trim(),
        appliedAt:         serverTimestamp(),
      });

      applyJob(applyModalJob.id, applyModalJob.role, applyModalJob.employerName);

      setApplyModalJob(null);
      setCoverLetter('');
      Alert.alert('🎉 Application Submitted!', `You applied for ${applyModalJob.role}. Good luck! 🍀`);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // The jobs are filtered here based on search and category
  // AND importantly, if the user is in employer mode, they only see their OWN jobs.
  const filtered = jobs.filter((j) => {
    // If employer mode is ON, only show jobs where employerId matches the current user's uid
    if (isEmployerMode && auth.currentUser) {
      if ((j as any).employerId !== auth.currentUser.uid) {
         return false; // Skip jobs not belonging to this employer
      }
    }

    const matchSearch =
      j.role?.toLowerCase().includes(search.toLowerCase()) ||
      j.employerName?.toLowerCase().includes(search.toLowerCase()) ||
      j.country?.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 0 || j.jobType === CATEGORIES[activeCategory];
    return matchSearch && matchCat;
  });

  const handleEmployerOptions = (job: JobPost) => {
    Alert.alert(job.role, 'Manage this job post', [
      { text: '👥 View Applicants', onPress: () => fetchApplicants(job) },
      { text: '✏️ Request Edit',   onPress: () => { setEditingJob(job); setShowPostJob(true); } },
      {
        text: '🗑️ Request Delete', style: 'destructive',
        onPress: () => {
          Alert.alert('Request Delete?', 'Admin will review and remove this job post.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Request Delete', style: 'destructive',
              onPress: async () => {
                try {
                  await updateDoc(doc(db, 'jobs', job.firestoreId ?? job.id), {
                    deleteRequested: true, updatedAt: serverTimestamp(),
                  });
                  Alert.alert('✅ Requested', 'Delete request sent to admin.');
                } catch (e: any) { Alert.alert('Error', e.message); }
              },
            },
          ]);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const PlanModal = () => {
    if (!planModal) return null;
    const plan = PLANS[planModal];
    return (
      <Modal visible={!!planModal} transparent animationType="slide">
        <View style={planStyles.overlay}>
          <View style={planStyles.sheet}>
            <View style={[planStyles.planHeader, { backgroundColor: plan.color }]}>
              <Text style={planStyles.planIcon}>{plan.icon}</Text>
              <View style={{ flex: 1 }}>
                <View style={planStyles.badgeRow}>
                  <Text style={planStyles.planName}>{plan.name}</Text>
                  <View style={planStyles.badge}><Text style={planStyles.badgeText}>{plan.badge}</Text></View>
                </View>
                <Text style={planStyles.planTagline}>{plan.tagline}</Text>
              </View>
              <TouchableOpacity onPress={() => setPlanModal(null)} style={planStyles.closeBtn}>
                <Text style={planStyles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={planStyles.featureScroll} showsVerticalScrollIndicator={false}>
              <Text style={planStyles.featuresTitle}>What's Included:</Text>
              {plan.features.map((f, i) => (
                <View key={i} style={planStyles.featureRow}>
                  <Text style={planStyles.featureIcon}>{f.icon}</Text>
                  <Text style={planStyles.featureText}>{f.text}</Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={[planStyles.cta, { backgroundColor: plan.ctaEnabled ? plan.color : '#E2E8F0' }]}
              onPress={() => {
                if (plan.ctaEnabled)
                  Alert.alert('Contact Us', 'Please email us at hello@opthohub.com to upgrade your plan.');
              }}
              disabled={!plan.ctaEnabled}
            >
              <Text style={[planStyles.ctaText, { color: plan.ctaEnabled ? '#fff' : COLORS.textSecondary }]}>
                {plan.cta}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  if (activeChatJob) {
    return (
      <PrivateChatScreen
        jobId={activeChatJob.id}
        onBack={() => setActiveChatJob(null)}
        chatTitle="🛡️ Admin"
        chatSubTitle={`${activeChatJob.role} Discussion`}
      />
    );
  }

  if (viewApplicantsJob) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { flexDirection: 'row', alignItems: 'center' }]}>
          <TouchableOpacity onPress={() => setViewApplicantsJob(null)} style={{ padding: 4 }}>
            <Text style={{ fontSize: 14, color: COLORS.primary, fontWeight: '600' }}>← Back</Text>
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.headerTitle, { fontSize: 16 }]} numberOfLines={1}>
              👥 Applicants
            </Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {viewApplicantsJob.role} · {viewApplicantsJob.employerName}
            </Text>
          </View>
          <View style={{ backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>{applicants.length}</Text>
          </View>
        </View>

        {loadingApplicants ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={{ color: COLORS.textSecondary, marginTop: 12 }}>Loading applicants...</Text>
          </View>
        ) : applicants.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 }}>
            <Text style={{ fontSize: 48 }}>📭</Text>
            <Text style={{ fontSize: 18, fontWeight: '700', color: COLORS.textPrimary }}>No Applicants Yet</Text>
            <Text style={{ color: COLORS.textSecondary, textAlign: 'center', paddingHorizontal: 32 }}>
              Applications will appear here once job seekers apply.
            </Text>
          </View>
        ) : (
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
            {applicants.map((a) => <ApplicantCard key={a.id} applicant={a} />)}
            <View style={{ height: 40 }} />
          </ScrollView>
        )}
      </View>
    );
  }

  if (showPostJob) {
    return (
      <PostJobScreen
        onBack={() => { setShowPostJob(false); setEditingJob(null); }}
        editJob={editingJob}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            {isEmployerMode ? '🏥 Employer Portal' : '👁️ Eye-Care Jobs'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {isEmployerMode ? 'Post & manage your jobs' : 'Find your perfect role'}
          </Text>
        </View>
        <View style={styles.headerRight}>
          {!isEmployerMode && (
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={() => { setNotifModalVisible(true); clearUnread(); }}
            >
              <ShakingBell count={unreadCount} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.modeToggle, isEmployerMode && styles.modeToggleActive]}
            onPress={() => { setIsEmployerMode(!isEmployerMode); setSearch(''); setActiveCategory(0); }}
          >
            <Text style={[styles.modeToggleText, isEmployerMode && { color: COLORS.white }]}>
              {isEmployerMode ? '👤 Seeker Mode' : '🏥 Employer Mode'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {isEmployerMode && (
          <View style={planStyles.planSection}>
            <Text style={planStyles.planSectionTitle}>📦 Your Recruitment Plan</Text>
            <Text style={planStyles.planSectionSub}>Tap a plan to view details</Text>
            <View style={planStyles.planRow}>
              <TouchableOpacity style={[planStyles.planCard, planStyles.planCardActive]} onPress={() => setPlanModal('basic')}>
                <Text style={planStyles.planCardIcon}>📋</Text>
                <Text style={planStyles.planCardName}>Basic</Text>
                <View style={planStyles.activeDot} />
              </TouchableOpacity>
              <TouchableOpacity style={[planStyles.planCard, planStyles.planCardUpgrade]} onPress={() => setPlanModal('premium')}>
                <Text style={planStyles.planCardIcon}>⭐</Text>
                <Text style={[planStyles.planCardName, { color: '#7C3AED' }]}>Premium</Text>
                <Text style={planStyles.comingSoonText}>Soon</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[planStyles.planCard, planStyles.planCardCollaborate]} onPress={() => setPlanModal('collaborate')}>
                <Text style={planStyles.planCardIcon}>🤝</Text>
                <Text style={[planStyles.planCardName, { color: '#B45309' }]}>Collaborate</Text>
                <Text style={[planStyles.comingSoonText, { color: '#B45309' }]}>Soon</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {isEmployerMode && (
          <TouchableOpacity
            style={styles.postJobBanner}
            onPress={() => { setEditingJob(null); setShowPostJob(true); }}
          >
            <Text style={styles.postJobBannerIcon}>➕</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.postJobBannerTitle}>Post a New Job</Text>
              <Text style={styles.postJobBannerSub}>Reach 10,000+ optometrists</Text>
            </View>
            <Text style={styles.postJobBannerArrow}>→</Text>
          </TouchableOpacity>
        )}

        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Search roles, clinics, or locations..."
            style={styles.searchInput}
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {CATEGORIES.map((cat, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.chip, activeCategory === index && styles.activeChip]}
              onPress={() => setActiveCategory(index)}
            >
              <Text style={[styles.chipText, activeCategory === index && styles.activeChipText]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {isLoading && (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={{ color: COLORS.textSecondary, marginTop: 12 }}>Loading jobs...</Text>
          </View>
        )}

        {!isLoading && (
          <View style={styles.jobListSection}>
            <Text style={styles.resultsText}>
              {filtered.length} position{filtered.length !== 1 ? 's' : ''} found
            </Text>

            {filtered.length === 0 && (
              <Text style={styles.emptyText}>
                {isEmployerMode ? "Tap 'Post a New Job' to get started!" : 'No approved jobs yet. Check back soon!'}
              </Text>
            )}

            {filtered.map((job) => {
              const hasApplied = appliedJobIds.includes(job.id);
              return (
                <View key={job.id} style={styles.jobCard}>
                  <View style={styles.jobCardTop}>
                    <View style={styles.logoBox}>
                      <Text style={styles.logoText}>{job.employerName?.charAt(0) ?? '?'}</Text>
                    </View>
                    <View style={styles.jobInfo}>
                      <View style={styles.jobTitleRow}>
                        <Text style={styles.jobTitle} numberOfLines={1}>{job.role}</Text>
                        {job.isUrgent && (
                          <View style={styles.urgentBadge}>
                            <Text style={styles.urgentText}>🚨 Urgent</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.clinicName}>{job.employerName}</Text>
                      <Text style={styles.jobMeta}>
                        📍 {[job.area, job.district, job.state, job.country].filter(Boolean).join(', ')}
                      </Text>
                      <Text style={styles.jobMeta}>🎓 {job.experienceLevel}</Text>
                      {job.closingDate && (
                        <Text style={styles.closingDate}>⏳ Closes: {job.closingDate}</Text>
                      )}
                    </View>
                    {isEmployerMode && (
                      <TouchableOpacity onPress={() => handleEmployerOptions(job)} style={{ padding: 6 }}>
                        <Text style={{ color: '#94A3B8', fontSize: 22 }}>⋮</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <Text style={styles.jobDescription} numberOfLines={3}>{job.description}</Text>

                  <View style={styles.tagsRow}>
                    <View style={styles.tag}>
                      <Text style={styles.tagText}>{job.jobType}</Text>
                    </View>
                    <View style={[styles.tag, { backgroundColor: COLORS.lightGreen }]}>
                      <Text style={[styles.tagText, { color: COLORS.primary }]}>
                        {job.currency} {Number(job.salaryValue).toLocaleString('en-IN')} / {job.salaryPeriod}
                      </Text>
                    </View>
                  </View>

                  {job.skills?.length > 0 && (
                    <View style={styles.skillsRow}>
                      {job.skills.slice(0, 4).map((s) => (
                        <View key={s} style={styles.skillTag}>
                          <Text style={styles.skillTagText}>{s}</Text>
                        </View>
                      ))}
                      {job.skills.length > 4 && (
                        <Text style={styles.moreSkills}>+{job.skills.length - 4} more</Text>
                      )}
                    </View>
                  )}

                  {!isEmployerMode && (
                    <TouchableOpacity
                      style={[styles.cardApplyBtn, hasApplied && styles.cardAppliedBtn]}
                      onPress={() => {
                        if (hasApplied) {
                          Alert.alert('Already Applied', 'You have already applied for this position.');
                          return;
                        }
                        setApplyModalJob(job);
                        setCoverLetter('');
                      }}
                      disabled={hasApplied}
                    >
                      <Text style={[styles.cardApplyText, hasApplied && styles.appliedText]}>
                        {hasApplied ? '✅ Applied' : '⚡ Easy Apply'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {isEmployerMode && (
                    <View style={{ gap: 8, marginTop: 6 }}>
                      <TouchableOpacity
                        style={styles.viewApplicantsBtn}
                        onPress={() => fetchApplicants(job)}
                      >
                        <Text style={styles.viewApplicantsBtnText}>👥 View Applicants</Text>
                      </TouchableOpacity>

                      {/* ✨ CONDITION THOOKIYACHU: Ella employer job-kum Chat button varum ✨ */}
                      <TouchableOpacity
                        style={styles.chatAdminBtn}
                        onPress={() => setActiveChatJob(job)}
                      >
                        <Text style={styles.chatAdminBtnText}>💬 Chat with Admin</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <PlanModal />

      <Modal visible={!!applyModalJob} transparent animationType="slide">
        <View style={applyModalStyles.overlay}>
          <View style={applyModalStyles.sheet}>
            <Text style={applyModalStyles.title}>⚡ Apply for Job</Text>
            {applyModalJob && (
              <Text style={applyModalStyles.jobName}>
                {applyModalJob.role} · {applyModalJob.employerName}
              </Text>
            )}
            <Text style={applyModalStyles.infoText}>
              Your profile details (skills, experience, resume) will be shared with the employer.
            </Text>

            <Text style={applyModalStyles.label}>Cover Letter (Optional)</Text>
            <TextInput
              style={applyModalStyles.textArea}
              placeholder="Write a brief message to the employer..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
              value={coverLetter}
              onChangeText={setCoverLetter}
              textAlignVertical="top"
            />

            <View style={applyModalStyles.actions}>
              <TouchableOpacity
                style={applyModalStyles.cancelBtn}
                onPress={() => setApplyModalJob(null)}
              >
                <Text style={applyModalStyles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={applyModalStyles.submitBtn}
                onPress={submitApplication}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={applyModalStyles.submitText}>Submit Application 🚀</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {notifModalVisible && (
        <View style={styles.notifOverlay}>
          <View style={styles.notifModal}>
            <View style={styles.notifHeader}>
              <Text style={styles.notifTitle}>Notifications</Text>
              <TouchableOpacity onPress={() => setNotifModalVisible(false)}>
                <Text style={{ color: COLORS.textSecondary, fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {notifications.length === 0 && (
                <Text style={styles.notifEmpty}>No notifications yet.</Text>
              )}
              {notifications.map((notif) => (
                <View key={notif.id} style={styles.notifItem}>
                  <Text style={styles.notifItemText}>{notif.message}</Text>
                  <Text style={{fontSize: 10, color: '#94A3B8', marginTop: 4}}>{notif.createdAt}</Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.notifCloseBtn} onPress={() => setNotifModalVisible(false)}>
              <Text style={styles.notifCloseBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const applyModalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white, borderTopLeftRadius: 28,
    borderTopRightRadius: 28, padding: 24, paddingBottom: 40,
  },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  jobName: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 14 },
  infoText: {
    fontSize: 13, color: '#475569', lineHeight: 18,
    backgroundColor: COLORS.lightGreen, padding: 12, borderRadius: 10, marginBottom: 16,
  },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6 },
  textArea: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 12,
    padding: 12, fontSize: 14, color: COLORS.textPrimary,
    backgroundColor: COLORS.bg, minHeight: 100, marginBottom: 20,
  },
  actions: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1, backgroundColor: COLORS.bg, paddingVertical: 14,
    borderRadius: 14, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  cancelText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 14 },
  submitBtn: {
    flex: 2, backgroundColor: COLORS.primary,
    paddingVertical: 14, borderRadius: 14, alignItems: 'center',
  },
  submitText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});

const planStyles = StyleSheet.create({
  planSection: {
    margin: 16, marginBottom: 0,
    backgroundColor: COLORS.white, borderRadius: 16,
    padding: 16, borderWidth: 1, borderColor: COLORS.border,
  },
  planSectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  planSectionSub: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 14 },
  planRow: { flexDirection: 'row', gap: 10 },
  planCard: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 14, borderWidth: 2, gap: 4 },
  planCardActive: { backgroundColor: '#E0F2F1', borderColor: COLORS.primary },
  planCardUpgrade: { backgroundColor: '#F5F3FF', borderColor: '#7C3AED' },
  planCardCollaborate: { backgroundColor: '#FFFBEB', borderColor: '#B45309' },
  planCardIcon: { fontSize: 22 },
  planCardName: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  comingSoonText: { fontSize: 9, color: '#7C3AED', fontWeight: '600' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.white, borderTopLeftRadius: 24,
    borderTopRightRadius: 24, overflow: 'hidden', maxHeight: '80%',
  },
  planHeader: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 12 },
  planIcon: { fontSize: 32 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  planName: { color: '#fff', fontSize: 18, fontWeight: '800' },
  badge: { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  planTagline: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  closeBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  featureScroll: { padding: 20, maxHeight: 280 },
  featuresTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 12 },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  featureIcon: { fontSize: 20 },
  featureText: { flex: 1, fontSize: 14, color: COLORS.textPrimary, lineHeight: 20 },
  cta: { margin: 16, padding: 16, borderRadius: 14, alignItems: 'center' },
  ctaText: { fontSize: 15, fontWeight: '700' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    padding: 16, paddingTop: 50, backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  headerSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  bellBtn: { padding: 6 },
  modeToggle: { backgroundColor: COLORS.lightGreen, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  modeToggleActive: { backgroundColor: '#1E293B' },
  modeToggleText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  postJobBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.primary, margin: 16, borderRadius: 14, padding: 16,
  },
  postJobBannerIcon: { fontSize: 24 },
  postJobBannerTitle: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  postJobBannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  postJobBannerArrow: { fontSize: 20, color: COLORS.white },
  searchContainer: { padding: 16 },
  searchInput: {
    backgroundColor: COLORS.white, padding: 14, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.border, color: COLORS.textPrimary,
  },
  filterScroll: { paddingLeft: 16, marginBottom: 16 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: COLORS.white, marginRight: 10, borderWidth: 1, borderColor: COLORS.border,
  },
  activeChip: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, color: COLORS.textSecondary },
  activeChipText: { color: COLORS.white, fontWeight: '600' },
  jobListSection: { padding: 16 },
  resultsText: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 12 },
  emptyText: { textAlign: 'center', color: '#94A3B8', fontSize: 14, marginTop: 40, lineHeight: 22 },
  jobCard: {
    backgroundColor: COLORS.white, borderRadius: 16, marginBottom: 14,
    padding: 16, borderWidth: 1, borderColor: COLORS.border, elevation: 2,
  },
  jobCardTop: { flexDirection: 'row', marginBottom: 10 },
  logoBox: {
    width: 46, height: 46, borderRadius: 12, backgroundColor: COLORS.lightGreen,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  logoText: { fontSize: 20, fontWeight: '700', color: COLORS.primary },
  jobInfo: { flex: 1 },
  jobTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 2 },
  jobTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  urgentBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  urgentText: { color: COLORS.danger, fontSize: 11, fontWeight: '700' },
  clinicName: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 2 },
  jobMeta: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  closingDate: { fontSize: 11, color: COLORS.amber, marginTop: 3, fontWeight: '600' },
  jobDescription: { fontSize: 13, color: '#475569', lineHeight: 20, marginBottom: 10 },
  tagsRow: { flexDirection: 'row', gap: 8, marginBottom: 10, flexWrap: 'wrap' },
  tag: { backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 },
  tagText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  skillTag: { backgroundColor: COLORS.lightGreen, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  skillTagText: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
  moreSkills: { fontSize: 11, color: COLORS.textSecondary, alignSelf: 'center' },
  cardApplyBtn: { backgroundColor: COLORS.primary, padding: 13, borderRadius: 12, alignItems: 'center' },
  cardAppliedBtn: { backgroundColor: '#D1FAE5', borderWidth: 1, borderColor: '#6EE7B7' },
  cardApplyText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  appliedText: { color: '#065F46', fontWeight: '700' },
  viewApplicantsBtn: {
    backgroundColor: '#EFF6FF', padding: 12, borderRadius: 12,
    alignItems: 'center', borderWidth: 1, borderColor: '#BFDBFE',
  },
  viewApplicantsBtnText: { color: '#1D4ED8', fontWeight: '700', fontSize: 14 },
  
  chatAdminBtn: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)', 
    padding: 12, borderRadius: 12, alignItems: 'center',
    borderWidth: 1, borderColor: '#3B82F6',
  },
  chatAdminBtnText: { color: '#3B82F6', fontWeight: '700', fontSize: 14 },

  notifOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-start', paddingTop: 110,
  },
  notifModal: { backgroundColor: COLORS.white, marginHorizontal: 16, borderRadius: 16, padding: 16 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  notifTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  notifEmpty: { textAlign: 'center', color: '#94A3B8', fontSize: 13, padding: 20 },
  notifItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  notifItemText: { fontSize: 13, color: COLORS.textPrimary, lineHeight: 20 },
  notifCloseBtn: { marginTop: 12, padding: 12, alignItems: 'center', backgroundColor: COLORS.bg, borderRadius: 12 },
  notifCloseBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
});