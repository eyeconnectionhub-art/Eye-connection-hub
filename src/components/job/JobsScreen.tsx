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

// ✨ FIXED IMPORT PATH: Points exactly to your screens folder
import { PostJobScreen } from '../../screens/Jobs/PostJobScreen';

import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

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
  success: '#10B981',
};

const CATEGORIES = ['All', 'Full-time', 'Part-time', 'Contract', 'Locum'];

// ─── Applicant Card (Employer view with Actions) ──────────────────────────
const ApplicantCard = ({ applicant }: { applicant: any }) => {
  const getStatusStyle = (status: string) => {
    switch(status) {
      case 'shortlisted': return { text: '✨ Shortlisted', bg: '#D1FAE5', color: '#065F46' };
      case 'rejected': return { text: '❌ Rejected', bg: '#FEE2E2', color: '#991B1B' };
      default: return { text: '⏳ Pending', bg: '#FEF3C7', color: '#92400E' };
    }
  };

  const statusInfo = getStatusStyle(applicant.status);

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

  const updateStatus = async (newStatus: 'shortlisted' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'applications', applicant.id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      Alert.alert('Success', `Applicant is now ${newStatus}!`);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  return (
    <View style={appStyles.card}>
      <View style={appStyles.header}>
        <View style={appStyles.avatar}>
          {applicant.profileImage ? (
            <Image source={{ uri: applicant.profileImage }} style={{ width: '100%', height: '100%', borderRadius: 22 }} />
          ) : (
            <Text style={appStyles.avatarText}>{applicant.name?.charAt(0)?.toUpperCase() ?? '?'}</Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={appStyles.name}>{applicant.name || 'Unknown'}</Text>
          <Text style={appStyles.role}>{applicant.currentRole || 'Optometrist'}</Text>
        </View>
        <View style={[appStyles.statusBadge, { backgroundColor: statusInfo.bg }]}>
          <Text style={[appStyles.statusText, { color: statusInfo.color }]}>{statusInfo.text}</Text>
        </View>
      </View>

      <View style={appStyles.section}>
        <Text style={appStyles.detail}>📍 {applicant.location || 'Location Not Set'}</Text>
        <Text style={appStyles.detail}>🏆 Experience: {applicant.yearsOfExperience || '0'} yrs</Text>
      </View>

      {/* Action Buttons for Employer */}
      <View style={appStyles.actionRow}>
        <TouchableOpacity style={appStyles.docBtn} onPress={() => openDocument(applicant.resumeUrl)}>
          <Text style={appStyles.docBtnText}>📎 Resume</Text>
        </TouchableOpacity>
        
        {applicant.status === 'pending' && (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity 
              style={[appStyles.actionBtn, { backgroundColor: COLORS.success }]} 
              onPress={() => updateStatus('shortlisted')}
            >
              <Text style={appStyles.actionBtnText}>✅ Shortlist</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[appStyles.actionBtn, { backgroundColor: COLORS.danger }]} 
              onPress={() => updateStatus('rejected')}
            >
              <Text style={appStyles.actionBtnText}>❌ Reject</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export const JobsScreen = () => {
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [appliedHistory, setAppliedHistory] = useState<any[]>([]); 
  const [isLoading, setIsLoading] = useState(true);
  const [isEmployerMode, setIsEmployerMode] = useState(false);
  const [showAppliedOnly, setShowAppliedOnly] = useState(false); 
  
  const [activeCategory, setActiveCategory] = useState(0);
  const [search, setSearch] = useState('');
  
  const { appliedJobIds, applyJob, unreadCount, clearUnread } = useJobStore();
  const [applyModalJob, setApplyModalJob] = useState<JobPost | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [viewApplicantsJob, setViewApplicantsJob] = useState<JobPost | null>(null);
  const [applicants, setApplicants] = useState<any[]>([]);

  // ── Firestore Listeners ──
  useEffect(() => {
    const user = auth.currentUser;
    // 1. Live Jobs
    const qJobs = query(collection(db, 'jobs'), where('status', '==', 'approved'));
    const unsubJobs = onSnapshot(qJobs, (snap) => {
      setJobs(snap.docs.map(d => ({ id: d.id, firestoreId: d.id, ...d.data() } as JobPost)));
      setIsLoading(false);
    });

    // 2. Seeker's Applied History (Dashboard)
    let unsubApplied = () => {};
    if (user) {
      const qApplied = query(collection(db, 'applications'), where('applicantId', '==', user.uid));
      unsubApplied = onSnapshot(qApplied, (snap) => {
        setAppliedHistory(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      });
    }

    return () => { unsubJobs(); unsubApplied(); };
  }, []);

  const fetchApplicants = async (job: JobPost) => {
    setViewApplicantsJob(job);
    const q = query(collection(db, 'applications'), where('jobId', '==', job.id), orderBy('appliedAt', 'desc'));
    onSnapshot(q, (snap) => setApplicants(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  };

  const submitApplication = async () => {
    if (!applyModalJob) return;
    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      const { profile } = useUserStore.getState();
      
      await addDoc(collection(db, 'applications'), {
        jobId: applyModalJob.id,
        jobRole: applyModalJob.role,
        employerName: applyModalJob.employerName,
        employerId: (applyModalJob as any).employerId ?? '',
        applicantId: user?.uid,
        name: profile.name || user?.email || 'Unknown',
        profileImage: profile.profileImageUri || '',
        location: profile.city || '',
        yearsOfExperience: profile.yearsOfExperience || '',
        resumeUrl: profile.resumeUri || '',
        status: 'pending', 
        appliedAt: serverTimestamp(),
      });

      applyJob(applyModalJob.id, applyModalJob.role, applyModalJob.employerName);
      setApplyModalJob(null);
      Alert.alert('🎉 Applied!', 'Your application is sent to the employer.');
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setIsSubmitting(false); }
  };

  const filtered = jobs.filter((j) => {
    const matchSearch = j.role?.toLowerCase().includes(search.toLowerCase()) || j.employerName?.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 0 || j.jobType === CATEGORIES[activeCategory];
    return matchSearch && matchCat;
  });

  return (
    <View style={styles.container}>
      {/* Header with Mode Toggle */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={styles.headerTitle}>{isEmployerMode ? '🏥 Employer' : '👁️ OptoHub Jobs'}</Text>
            <Text style={styles.headerSubtitle}>{isEmployerMode ? 'Manage your listings' : 'Find your role'}</Text>
          </View>
          <TouchableOpacity style={styles.modeToggle} onPress={() => setIsEmployerMode(!isEmployerMode)}>
            <Text style={styles.modeToggleText}>{isEmployerMode ? 'Switch to Seeker' : 'Switch to Employer'}</Text>
          </TouchableOpacity>
        </View>

        {/* ✨ SEEKER DASHBOARD TOGGLE ✨ */}
        {!isEmployerMode && (
          <View style={styles.dashboardToggle}>
            <TouchableOpacity 
              style={[styles.toggleBtn, !showAppliedOnly && styles.toggleActive]} 
              onPress={() => setShowAppliedOnly(false)}
            >
              <Text style={[styles.toggleText, !showAppliedOnly && styles.toggleTextActive]}>All Jobs</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.toggleBtn, showAppliedOnly && styles.toggleActive]} 
              onPress={() => setShowAppliedOnly(true)}
            >
              <Text style={[styles.toggleText, showAppliedOnly && styles.toggleTextActive]}>My Applications ({appliedHistory.length})</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {showAppliedOnly && !isEmployerMode ? (
          /* ✨ SEEKER DASHBOARD VIEW ✨ */
          appliedHistory.length > 0 ? (
            appliedHistory.map((app) => (
              <View key={app.id} style={styles.historyCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.historyRole}>{app.jobRole}</Text>
                  <Text style={styles.historyEmployer}>{app.employerName}</Text>
                </View>
                <View style={[styles.historyStatus, 
                  app.status === 'shortlisted' ? { backgroundColor: '#D1FAE5' } : 
                  app.status === 'rejected' ? { backgroundColor: '#FEE2E2' } : { backgroundColor: '#FEF3C7' }
                ]}>
                  <Text style={{ fontSize: 10, fontWeight: '700', textTransform: 'uppercase', color: COLORS.textPrimary }}>{app.status}</Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No applications yet. Start applying!</Text>
          )
        ) : (
          /* NORMAL JOB LIST */
          filtered.map((job) => {
            const hasApplied = appliedJobIds.includes(job.id);
            return (
              <View key={job.id} style={styles.jobCard}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.jobTitle}>{job.role}</Text>
                    <Text style={styles.clinicName}>{job.employerName}</Text>
                    <Text style={styles.jobMeta}>📍 {[job.area, job.district, job.state, job.country].filter(Boolean).join(', ')}</Text>
                  </View>
                  {isEmployerMode ? (
                    <TouchableOpacity onPress={() => fetchApplicants(job)} style={styles.viewAppBtn}>
                      <Text style={styles.viewAppText}>Applicants</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity 
                      disabled={hasApplied}
                      onPress={() => setApplyModalJob(job)}
                      style={[styles.applyBtn, hasApplied && { backgroundColor: '#D1FAE5' }]}
                    >
                      <Text style={[styles.applyBtnText, hasApplied && { color: '#065F46' }]}>{hasApplied ? '✅ Applied' : 'Apply'}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Applicants Modal View for Employer */}
      <Modal visible={!!viewApplicantsJob} animationType="slide">
        <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setViewApplicantsJob(null)}><Text style={{ color: COLORS.primary, fontWeight: '700' }}>← Back</Text></TouchableOpacity>
            <Text style={styles.modalTitle}>Applicants ({applicants.length})</Text>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {applicants.length === 0 ? (
              <Text style={styles.emptyText}>No Applicants Yet</Text>
            ) : (
              applicants.map(a => <ApplicantCard key={a.id} applicant={a} />)
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Apply Modal */}
      <Modal visible={!!applyModalJob} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.applySheet}>
            <Text style={styles.modalTitle}>Easy Apply</Text>
            <Text style={{ color: COLORS.textSecondary, marginBottom: 20 }}>Confirm applying for {applyModalJob?.role}?</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setApplyModalJob(null)}><Text>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={submitApplication} disabled={isSubmitting}>
                {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700' }}>Confirm Application</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  headerSubtitle: { fontSize: 13, color: COLORS.textSecondary },
  modeToggle: { backgroundColor: COLORS.lightGreen, padding: 8, borderRadius: 8 },
  modeToggleText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  dashboardToggle: { flexDirection: 'row', marginTop: 15, backgroundColor: COLORS.bg, borderRadius: 10, padding: 4 },
  toggleBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  toggleActive: { backgroundColor: '#fff', elevation: 2 },
  toggleText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  toggleTextActive: { color: COLORS.primary, fontWeight: '800' },
  jobCard: { backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  jobTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  clinicName: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  jobMeta: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
  applyBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, alignSelf: 'center' },
  applyBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  viewAppBtn: { backgroundColor: '#EFF6FF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#BFDBFE' },
  viewAppText: { color: '#1D4ED8', fontSize: 12, fontWeight: '700' },
  historyCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 10, alignItems: 'center', borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  historyRole: { fontSize: 14, fontWeight: '700' },
  historyEmployer: { fontSize: 12, color: COLORS.textSecondary },
  historyStatus: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  applySheet: { backgroundColor: '#fff', padding: 25, borderRadius: 20 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#fff', gap: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800' },
  cancelBtn: { flex: 1, padding: 15, alignItems: 'center', borderRadius: 12, backgroundColor: COLORS.bg },
  confirmBtn: { flex: 2, padding: 15, alignItems: 'center', borderRadius: 12, backgroundColor: COLORS.primary },
  emptyText: { textAlign: 'center', marginTop: 50, color: COLORS.textSecondary },
});

const appStyles = StyleSheet.create({
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 15, borderWidth: 1, borderColor: COLORS.border },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.lightGreen, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  name: { fontSize: 15, fontWeight: '700' },
  role: { fontSize: 12, color: COLORS.textSecondary },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '800' },
  section: { marginBottom: 12 },
  detail: { fontSize: 13, color: COLORS.textPrimary, marginBottom: 4 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 12 },
  docBtn: { backgroundColor: '#F8FAFC', padding: 8, borderRadius: 6, borderWidth: 1, borderColor: COLORS.border },
  docBtnText: { fontSize: 12, fontWeight: '600' },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  actionBtnText: { color: '#fff', fontSize: 11, fontWeight: '800' },
});